import type { Metadata } from "next";
import { getAllPensions } from "@/lib/data";
import { formatKrw } from "@/lib/format";
import { savePension } from "@/app/admin/actions";
import type { Pension } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "펜션 관리",
  robots: { index: false, follow: false },
};

const STATUS_LABEL: Record<string, string> = {
  published: "공개",
  draft: "임시",
  archived: "보관",
};

function PensionFields({ pension }: { pension?: Pension }) {
  const roomsText = (pension?.rooms ?? [])
    .map((room) => [room.name, room.capacity ?? "", room.note ?? ""].join(" | "))
    .join("\n");

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {pension && <input type="hidden" name="id" value={pension.id} />}

      <div>
        <label className="label">숙소 이름 *</label>
        <input name="name" defaultValue={pension?.name ?? ""} required maxLength={80} className="field !py-2.5 text-[13px]" placeholder="예: 고라데이마을 숙박" />
      </div>
      <div>
        <label className="label">주소 슬러그 * (영문·숫자·-)</label>
        <input
          name="slug"
          defaultValue={pension?.slug ?? ""}
          required
          pattern="[a-z0-9][a-z0-9\-]{1,58}[a-z0-9]"
          className="field !py-2.5 text-[13px]"
          placeholder="예: goradei"
        />
        <p className="mt-1 text-[11px] text-forest-400">공개 주소: /pensions/슬러그</p>
      </div>
      <div>
        <label className="label">지역</label>
        <input name="region" defaultValue={pension?.region ?? ""} maxLength={80} className="field !py-2.5 text-[13px]" placeholder="예: 강원 횡성 청일면 봉명리" />
      </div>
      <div>
        <label className="label">주소</label>
        <input name="address" defaultValue={pension?.address ?? ""} maxLength={200} className="field !py-2.5 text-[13px]" placeholder="예: 강원특별자치도 횡성군 청일면 봉명로 375-1" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">한 줄 소개</label>
        <input name="summary" defaultValue={pension?.summary ?? ""} maxLength={300} className="field !py-2.5 text-[13px]" placeholder="카드에 표시되는 한 줄 설명" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">소개 본문 (빈 줄로 문단 구분)</label>
        <textarea name="description" defaultValue={pension?.description ?? ""} rows={4} maxLength={4000} className="field resize-y !py-2.5 text-[13px]" />
      </div>
      <div>
        <label className="label">편의 시설 (쉼표로 구분)</label>
        <input name="amenities" defaultValue={(pension?.amenities ?? []).join(", ")} className="field !py-2.5 text-[13px]" placeholder="주차, 마을 식당, 산책로" />
      </div>
      <div>
        <label className="label">객실 (한 줄에 하나: 이름 | 인원 | 비고)</label>
        <textarea name="rooms" defaultValue={roomsText} rows={2} className="field resize-y !py-2.5 text-[13px]" placeholder="20평형 | 4~6인 | 상담 후 안내" />
      </div>
      <div>
        <label className="label">기본 요금(원, 비우면 &lsquo;상담 후 안내&rsquo;)</label>
        <input name="basePrice" defaultValue={pension?.base_price ?? ""} inputMode="numeric" className="field !py-2.5 text-[13px]" placeholder="예: 120000" />
      </div>
      <div>
        <label className="label">위탁 수수료율(%)</label>
        <input name="commissionRate" defaultValue={pension?.commission_rate ?? 15} inputMode="decimal" className="field !py-2.5 text-[13px]" placeholder="예: 15" />
      </div>
      <div>
        <label className="label">문의 전화 (선택)</label>
        <input name="contactPhone" defaultValue={pension?.contact_phone ?? ""} maxLength={40} className="field !py-2.5 text-[13px]" placeholder="비우면 홈페이지 폼 안내" />
      </div>
      <div>
        <label className="label">정렬 순서</label>
        <input name="sortOrder" defaultValue={pension?.sort_order ?? 0} inputMode="numeric" className="field !py-2.5 text-[13px]" />
      </div>
      <div>
        <label className="label">공개 상태</label>
        <select name="status" defaultValue={pension?.status ?? "draft"} className="field !py-2.5 text-[13px]">
          <option value="draft">임시 (사이트에 안 보임)</option>
          <option value="published">공개</option>
          <option value="archived">보관</option>
        </select>
      </div>
      <div className="flex items-end pb-1">
        <label className="flex items-center gap-2 text-[13px] text-forest-700">
          <input type="checkbox" name="isFlagship" defaultChecked={pension?.is_flagship ?? false} className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          1호점(직영)으로 표시
        </label>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="rounded-xl bg-forest-700 px-5 py-2.5 text-[13px] font-semibold text-cream-50">
          {pension ? "수정 저장" : "펜션 등록"}
        </button>
      </div>
    </div>
  );
}

export default async function AdminPensionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [params, pensions] = await Promise.all([searchParams, getAllPensions()]);
  const published = pensions.filter((pension) => pension.status === "published").length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay-500">Pensions</p>
          <h1 className="mt-1.5 font-serif text-2xl text-forest-900 sm:text-3xl">펜션 관리</h1>
          <p className="mt-1.5 text-[13px] text-forest-500">
            위탁·제휴 펜션을 등록하면 공개 사이트 숙박 목록에 바로 반영됩니다. 총 {pensions.length}곳 · 공개 {published}곳
          </p>
        </div>
      </header>

      {params.saved && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-[13px] text-emerald-800">
          저장되었습니다. 공개 상태라면 사이트에 반영됩니다.
        </p>
      )}
      {params.error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-[13px] text-red-700">
          저장하지 못했습니다. 이름·슬러그(영문 소문자·숫자·-)를 확인해 주세요.
        </p>
      )}

      <details className="card p-5" open={pensions.length === 0}>
        <summary className="cursor-pointer text-[14px] font-semibold text-forest-800">
          + 새 펜션 등록
        </summary>
        <form action={savePension} className="mt-4">
          <PensionFields />
        </form>
      </details>

      <ul className="space-y-3">
        {pensions.map((pension) => (
          <li key={pension.id} className="card overflow-hidden">
            <details>
              <summary className="flex cursor-pointer list-none flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-semibold text-forest-900">{pension.name}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        pension.status === "published"
                          ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                          : pension.status === "archived"
                            ? "border-stone-200 bg-stone-100 text-stone-500"
                            : "border-amber-200 bg-amber-100 text-amber-800"
                      }`}
                    >
                      {STATUS_LABEL[pension.status] ?? pension.status}
                    </span>
                    {pension.is_flagship && (
                      <span className="rounded-full bg-clay-500/10 px-2 py-0.5 text-[11px] font-semibold text-clay-600">1호점</span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-[12px] text-forest-500">
                    /pensions/{pension.slug} · {pension.region ?? "지역 미입력"} · 수수료 {pension.commission_rate}% ·{" "}
                    {pension.base_price ? formatKrw(pension.base_price) : "요금 상담"}
                  </p>
                </div>
                <span className="shrink-0 text-[12px] text-forest-400">수정</span>
              </summary>
              <div className="border-t border-cream-200 bg-cream-50/60 px-5 py-5">
                <form action={savePension}>
                  <PensionFields pension={pension} />
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>

      <p className="rounded-2xl border border-cream-200 bg-white px-5 py-4 text-[12px] leading-relaxed text-forest-500">
        삭제 대신 <strong className="font-semibold text-forest-700">보관</strong> 상태를 사용하세요. 이미 들어온 문의와
        수익 기록이 함께 남고, 사이트에서는 내려갑니다.
      </p>
    </div>
  );
}
