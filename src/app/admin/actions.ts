"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/supabase";
import { assertAdmin, endSession, startSession, verifyPassword, verifyUsername } from "@/lib/auth";

const INQUIRY_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
const PENSION_STATUSES = ["draft", "published", "archived"] as const;
const STAY_TYPES = ["experience", "pension", "camping", "guesthouse"] as const;
const PENSION_STAGES = ["open", "preparing", "demo"] as const;
const UNIT_TYPES = ["room", "house", "site", "deck", "glamping"] as const;
const PARTNER_STATUSES = ["new", "contacted", "proposal", "contracted", "closed"] as const;

const LOGIN_WINDOW_MINUTES = 15;
const LOGIN_MAX_FAILURES = 5;

function text(formData: FormData, key: string, max = 300): string {
  const value = formData.get(key);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function number(formData: FormData, key: string): number | null {
  const value = text(formData, key, 20).replace(/[^0-9]/g, "");
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function clientIp(): Promise<string> {
  const headerBag = await headers();
  const forwarded = headerBag.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || headerBag.get("x-real-ip") || "unknown";
  return crypto.createHash("sha256").update(`${ip}:bm-admin-login`).digest("hex").slice(0, 24);
}

export async function loginAction(formData: FormData) {
  const username = text(formData, "username", 60) || "admin";
  const password = String(formData.get("password") ?? "");
  const ip = await clientIp();

  try {
    const client = db();
    const since = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60 * 1000).toISOString();
    const { count } = await client
      .from("admin_login_attempts")
      .select("id", { count: "exact", head: true })
      .eq("ip", ip)
      .eq("success", false)
      .gte("created_at", since);

    if ((count ?? 0) >= LOGIN_MAX_FAILURES) {
      redirect("/admin/login?error=locked");
    }

    const valid = verifyUsername(username) && verifyPassword(password);

    await client.from("admin_login_attempts").insert({ ip, success: valid });

    if (!valid) {
      redirect("/admin/login?error=invalid");
    }
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    // 리다이렉트 예외는 Next.js가 처리하므로 그대로 던진다.
    if (typeof error === "object" && error !== null && "digest" in error) throw error;
    console.error("[admin] 로그인 처리 실패", error);
    redirect("/admin/login?error=server");
  }

  await startSession(username);
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

export async function updateInquiryStatus(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id", 40);
  const status = text(formData, "status", 20);

  if (!id || !INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number])) {
    redirect("/admin/inquiries?error=invalid");
  }

  const { error } = await db()
    .from("inquiries")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("[admin] 문의 상태 변경 실패", error);
    redirect("/admin/inquiries?error=update");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/revenue");
  redirect("/admin/inquiries?updated=1");
}

export async function updateInquiryDetails(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id", 40);
  if (!id) redirect("/admin/inquiries?error=invalid");

  const quotedAmount = number(formData, "quotedAmount");
  const adminMemo = text(formData, "adminMemo", 1000);

  const { error } = await db()
    .from("inquiries")
    .update({
      quoted_amount: quotedAmount,
      admin_memo: adminMemo || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("[admin] 문의 상세 저장 실패", error);
    redirect("/admin/inquiries?error=update");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/revenue");
  redirect("/admin/inquiries?updated=1");
}

function parseAmenities(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);
}

function parseRooms(value: string): { name: string; capacity?: string; note?: string }[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 20)
    .map((line) => {
      const [name, capacity, note] = line.split("|").map((part) => part?.trim());
      return { name: name || "객실", capacity: capacity || undefined, note: note || undefined };
    });
}

export async function savePension(formData: FormData) {
  await assertAdmin();

  const id = text(formData, "id", 40);
  const name = text(formData, "name", 80);
  const slug = text(formData, "slug", 60).toLowerCase();
  const status = text(formData, "status", 20);
  const commissionRate = Number(text(formData, "commissionRate", 10).replace(/[^0-9.]/g, ""));

  if (!name) redirect("/admin/pensions?error=name");
  if (!/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(slug)) redirect("/admin/pensions?error=slug");
  if (!PENSION_STATUSES.includes(status as (typeof PENSION_STATUSES)[number])) {
    redirect("/admin/pensions?error=status");
  }

  const payload = {
    name,
    slug,
    region: text(formData, "region", 80) || null,
    address: text(formData, "address", 200) || null,
    summary: text(formData, "summary", 300) || null,
    description: text(formData, "description", 4000) || null,
    amenities: parseAmenities(text(formData, "amenities", 800)),
    rooms: parseRooms(text(formData, "rooms", 1200)),
    base_price: number(formData, "basePrice"),
    commission_rate: Number.isFinite(commissionRate) && commissionRate >= 0 && commissionRate <= 100 ? commissionRate : 30,
    status,
    is_flagship: formData.get("isFlagship") === "on",
    sort_order: number(formData, "sortOrder") ?? 0,
    contact_phone: text(formData, "contactPhone", 40) || null,
    stay_type: STAY_TYPES.includes(text(formData, "stayType", 20) as (typeof STAY_TYPES)[number])
      ? text(formData, "stayType", 20)
      : "pension",
    stage: PENSION_STAGES.includes(text(formData, "stage", 20) as (typeof PENSION_STAGES)[number])
      ? text(formData, "stage", 20)
      : "open",
    memo: text(formData, "memo", 120) || null,
    updated_at: new Date().toISOString(),
  };

  const client = db();
  const query = id
    ? client.from("pensions").update(payload).eq("id", id)
    : client.from("pensions").insert(payload);

  const { error } = await query;

  if (error) {
    console.error("[admin] 펜션 저장 실패", error);
    redirect("/admin/pensions?error=save");
  }

  revalidatePath("/");
  revalidatePath("/admin/pensions");
  revalidatePath("/admin/revenue");
  redirect("/admin/pensions?saved=1");
}

export async function updateCommissionRate(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id", 40);
  const rate = Number(text(formData, "commissionRate", 10).replace(/[^0-9.]/g, ""));

  if (!id || !Number.isFinite(rate) || rate < 0 || rate > 100) {
    redirect("/admin/revenue?error=rate");
  }

  const { error } = await db()
    .from("pensions")
    .update({ commission_rate: rate, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("[admin] 수수료율 저장 실패", error);
    redirect("/admin/revenue?error=save");
  }

  revalidatePath("/admin/revenue");
  redirect(`/admin/revenue?updated=1`);
}

export async function saveUnit(formData: FormData) {
  await assertAdmin();

  const id = text(formData, "id", 40);
  const pensionId = text(formData, "pensionId", 40);
  const name = text(formData, "name", 80);
  const unitTypeInput = text(formData, "unitType", 20);

  if (!pensionId || !name) redirect("/admin/pensions?error=unit");

  const unitType = UNIT_TYPES.includes(unitTypeInput as (typeof UNIT_TYPES)[number]) ? unitTypeInput : "room";
  const status = text(formData, "unitStatus", 20) === "hidden" ? "hidden" : "active";

  const payload = {
    pension_id: pensionId,
    name,
    unit_type: unitType,
    capacity: text(formData, "capacity", 40) || null,
    base_price: number(formData, "basePrice"),
    weekend_price: number(formData, "weekendPrice"),
    description: text(formData, "unitDescription", 500) || null,
    includes: parseAmenities(text(formData, "includes", 400)),
    status,
    sort_order: number(formData, "unitSortOrder") ?? 0,
    updated_at: new Date().toISOString(),
  };

  const client = db();
  const { error } = id
    ? await client.from("units").update(payload).eq("id", id)
    : await client.from("units").insert(payload);

  if (error) {
    console.error("[admin] 옵션 저장 실패", error);
    redirect("/admin/pensions?error=unit");
  }

  revalidatePath("/");
  revalidatePath("/admin/pensions");
  redirect("/admin/pensions?unitSaved=1");
}

export async function hideUnit(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id", 40);
  if (!id) redirect("/admin/pensions?error=unit");

  const { error } = await db().from("units").update({ status: "hidden", updated_at: new Date().toISOString() }).eq("id", id);
  if (error) {
    console.error("[admin] 옵션 숨김 실패", error);
    redirect("/admin/pensions?error=unit");
  }

  revalidatePath("/");
  revalidatePath("/admin/pensions");
  redirect("/admin/pensions?unitSaved=1");
}

export async function updatePartnerInquiryStatus(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id", 40);
  const status = text(formData, "status", 20);

  if (!id || !PARTNER_STATUSES.includes(status as (typeof PARTNER_STATUSES)[number])) {
    redirect("/admin/partners?error=invalid");
  }

  const { error } = await db()
    .from("partner_inquiries")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("[admin] 파트너 상담 상태 변경 실패", error);
    redirect("/admin/partners?error=update");
  }

  revalidatePath("/admin/partners");
  revalidatePath("/admin");
  redirect("/admin/partners?updated=1");
}

export async function savePartnerMemo(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id", 40);
  if (!id) redirect("/admin/partners?error=invalid");

  const { error } = await db()
    .from("partner_inquiries")
    .update({ admin_memo: text(formData, "adminMemo", 1000) || null, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("[admin] 파트너 메모 저장 실패", error);
    redirect("/admin/partners?error=update");
  }

  revalidatePath("/admin/partners");
  redirect("/admin/partners?updated=1");
}
