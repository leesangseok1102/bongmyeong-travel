import { NextResponse, type NextRequest } from "next/server";
import { Client } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// TEMPORARY: one-off migration endpoint. Removed right after the schema is applied.
const MIGRATION_SQL = String.raw`-- ============================================================
-- 봉명리 여행 — 2026-12-17 OTA(에어비앤비·네이버 예약) 연동
--  1) units: 에어비앤비 iCal URL · 기타 iCal URL · 네이버 예약 URL · 동기화 상태
--  2) pensions: 숙소 공통 네이버 예약 URL
--  3) external_blocks: 외부 iCal 예약 · 네이버 예약 · 관리자 날짜 차단
-- 적용: Supabase SQL Editor에서 이 파일 전체 실행 (여러 번 실행해도 안전)
-- ============================================================

-- ---------- 1) 객실·사이트(Unit)별 OTA 연동 설정 ----------
alter table public.units
  add column if not exists airbnb_ical_url text,
  add column if not exists other_ical_url text,
  add column if not exists naver_booking_url text,
  add column if not exists ical_synced_at timestamptz,
  add column if not exists ical_sync_result text;

comment on column public.units.airbnb_ical_url is '에어비앤비 호스트 달력 iCal 내보내기 URL (에어비앤비 → 가져오기)';
comment on column public.units.other_ical_url is '그 외 OTA(야놀자·네이버 등) iCal URL';
comment on column public.units.naver_booking_url is '네이버 예약 페이지 URL (이 옵션 전용 · 비우면 숙소 공통 URL 사용)';
comment on column public.units.ical_synced_at is '마지막 외부 iCal 동기화 시각';
comment on column public.units.ical_sync_result is '마지막 외부 iCal 동기화 결과 요약';

-- ---------- 2) 숙소 공통 네이버 예약 URL ----------
alter table public.pensions
  add column if not exists naver_booking_url text;

comment on column public.pensions.naver_booking_url is '네이버 예약 페이지 URL (숙소 공통 · 옵션별 URL이 있으면 옵션 우선)';

-- ---------- 3) 외부 예약 · 날짜 차단 ----------
create table if not exists public.external_blocks (
  id uuid primary key default gen_random_uuid(),
  pension_id uuid not null references public.pensions (id) on delete cascade,
  unit_id uuid not null references public.units (id) on delete cascade,
  source text not null default 'airbnb' check (source in ('airbnb', 'other', 'naver', 'block')),
  external_uid text not null,
  summary text,
  guest_name text,
  phone text,
  check_in date not null,
  check_out date not null,
  guests integer,
  amount integer,
  memo text,
  status text not null default 'active' check (status in ('active', 'cancelled')),
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint external_blocks_amount_positive check (amount is null or amount >= 0),
  constraint external_blocks_period_order check (check_out > check_in)
);

comment on table public.external_blocks is '에어비앤비 iCal 동기화 예약 · 네이버 예약 · 관리자 날짜 차단';
comment on column public.external_blocks.source is 'airbnb(iCal 동기화) | other(기타 iCal) | naver(네이버 예약) | block(관리자 직접 차단)';
comment on column public.external_blocks.external_uid is 'iCal UID 또는 네이버 예약/차단 고유 키 (중복 방지)';

create unique index if not exists uq_external_blocks_uid on public.external_blocks (unit_id, source, external_uid);
create index if not exists idx_external_blocks_unit_dates on public.external_blocks (unit_id, check_in, check_out);
create index if not exists idx_external_blocks_pension on public.external_blocks (pension_id, check_in);

drop trigger if exists trg_external_blocks_updated_at on public.external_blocks;
create trigger trg_external_blocks_updated_at
  before update on public.external_blocks
  for each row execute function public.set_updated_at();

alter table public.external_blocks enable row level security;
revoke all on public.external_blocks from anon, authenticated;
`;

type Candidate = { host: string; port: number; user: string };

export async function POST(request: NextRequest) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || request.headers.get("x-migrate-secret") !== secret) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const password = process.env.SUPABASE_DB_PASSWORD;
  const supabaseUrl = process.env.SUPABASE_URL;
  if (!password || !supabaseUrl) {
    return NextResponse.json({ ok: false, error: "missing env" }, { status: 500 });
  }
  const ref = new URL(supabaseUrl).hostname.split(".")[0];
  const candidates: Candidate[] = [
    { host: "aws-1-ap-northeast-1.pooler.supabase.com", port: 5432, user: `postgres.${ref}` },
    { host: "aws-0-ap-northeast-1.pooler.supabase.com", port: 5432, user: `postgres.${ref}` },
    { host: "aws-1-ap-northeast-1.pooler.supabase.com", port: 6543, user: `postgres.${ref}` },
    { host: "aws-0-ap-northeast-1.pooler.supabase.com", port: 6543, user: `postgres.${ref}` },
    { host: `db.${ref}.supabase.co`, port: 5432, user: "postgres" },
  ];
  const attempts: { host: string; port: number; error?: string }[] = [];
  for (const cand of candidates) {
    const client = new Client({
      host: cand.host,
      port: cand.port,
      user: cand.user,
      password,
      database: "postgres",
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    });
    try {
      await client.connect();
      await client.query(MIGRATION_SQL);
      const cols = await client.query(
        "select table_name, column_name from information_schema.columns where (table_name = 'units' and column_name in ('airbnb_ical_url','other_ical_url','naver_booking_url','ical_synced_at','ical_sync_result')) or (table_name = 'pensions' and column_name = 'naver_booking_url') order by table_name, column_name",
      );
      const tables = await client.query(
        "select table_name from information_schema.tables where table_schema = 'public' and table_name = 'external_blocks'",
      );
      await client.end();
      return NextResponse.json({ ok: true, host: cand.host, port: cand.port, columns: cols.rows, tables: tables.rows });
    } catch (error) {
      attempts.push({ host: cand.host, port: cand.port, error: error instanceof Error ? error.message : String(error) });
      try {
        await client.end();
      } catch {}
    }
  }
  return NextResponse.json({ ok: false, attempts }, { status: 500 });
}
