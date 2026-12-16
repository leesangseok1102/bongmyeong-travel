import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bm_admin_session";
const SESSION_HOURS = 8;

export const ADMIN_COOKIE = COOKIE_NAME;

function sessionSecret(): string {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET(32자 이상)이 설정되지 않았습니다.");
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

export function verifyUsername(input: string): boolean {
  const expected = process.env.ADMIN_USERNAME ?? "admin";
  return safeEqual(input.trim(), expected);
}

/**
 * 비밀번호는 환경변수에 scrypt 해시로만 저장한다. (형식: scrypt$<saltHex>$<hashHex>)
 * 평문 비밀번호는 저장소나 코드에 남지 않는다.
 */
export function verifyPassword(input: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (!stored) return false;

  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  if (salt.length < 8 || expected.length < 16) return false;

  const actual = crypto.scryptSync(input, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

type SessionPayload = {
  u: string;
  exp: number;
};

function sign(payload: string): string {
  return b64url(crypto.createHmac("sha256", sessionSecret()).update(payload).digest());
}

export function createToken(username: string): string {
  const payload: SessionPayload = {
    u: username,
    exp: Date.now() + SESSION_HOURS * 60 * 60 * 1000,
  };
  const encoded = b64url(JSON.stringify(payload));
  return `${encoded}.${sign(encoded)}`;
}

export function readToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  if (!safeEqual(signature, sign(encoded))) return null;

  try {
    const payload = JSON.parse(fromB64url(encoded).toString("utf8")) as SessionPayload;
    if (!payload?.u || typeof payload.exp !== "number") return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function startSession(username: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, createToken(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  return readToken(jar.get(COOKIE_NAME)?.value);
}

export async function isAdmin(): Promise<boolean> {
  return (await getSession()) !== null;
}

export async function assertAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}
