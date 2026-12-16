import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bm_partner_session";
const SESSION_HOURS = 8;

function secret(): string {
  const value = process.env.PARTNER_SESSION_SECRET ?? process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("PARTNER_SESSION_SECRET(또는 ADMIN_SESSION_SECRET)이 설정되지 않았습니다.");
  }
  return value;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromB64url(input: string): Buffer {
  return Buffer.from(input.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPartnerUsername(input: string): boolean {
  return safeEqual(input.trim(), process.env.PARTNER_USERNAME ?? "partner");
}

export function verifyPartnerPassword(input: string): boolean {
  const stored = process.env.PARTNER_PASSWORD_HASH;
  if (!stored) return false;

  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  if (salt.length < 8 || expected.length < 16) return false;

  const actual = crypto.scryptSync(input, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

type Payload = { u: string; exp: number };

function sign(payload: string): string {
  return b64url(crypto.createHmac("sha256", secret()).update(payload).digest());
}

function readToken(token: string | undefined): Payload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  if (!safeEqual(signature, sign(encoded))) return null;
  try {
    const payload = JSON.parse(fromB64url(encoded).toString("utf8")) as Payload;
    if (!payload?.u || typeof payload.exp !== "number") return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function startPartnerSession(username: string): Promise<void> {
  const payload = b64url(JSON.stringify({ u: username, exp: Date.now() + SESSION_HOURS * 60 * 60 * 1000 }));
  const token = `${payload}.${sign(payload)}`;
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/partner",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function endPartnerSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/partner",
    maxAge: 0,
  });
}

export async function getPartnerSession(): Promise<Payload | null> {
  const jar = await cookies();
  return readToken(jar.get(COOKIE_NAME)?.value);
}

export async function isPartner(): Promise<boolean> {
  return (await getPartnerSession()) !== null;
}
