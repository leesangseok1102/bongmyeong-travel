-- ============================================================
-- 봉명로 여행 (Bongmyeong Travel) — Supabase schema
-- 적용 방법: Supabase Dashboard → SQL Editor → 이 파일 전체 실행
-- 설계 원칙
--   * 모든 DB 접근은 서버(Vercel)에서 service_role 키로만 수행한다.
--   * anon/authenticated 역할에는 어떤 정책도 주지 않고 RLS로 전면 차단한다.
--     (service_role은 RLS를 우회하므로 서버 코드는 정상 동작)
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- updated_at 자동 갱신 ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- 펜션(숙소) ----------
create table if not exists public.pensions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  region text,
  address text,
  summary text,
  description text,
  amenities text[] not null default '{}',
  rooms jsonb not null default '[]'::jsonb,
  base_price integer,
  commission_rate numeric(5,2) not null default 30.00,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_flagship boolean not null default false,
  sort_order integer not null default 0,
  contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pensions_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'),
  constraint pensions_commission_range check (commission_rate >= 0 and commission_rate <= 100),
  constraint pensions_base_price_positive check (base_price is null or base_price >= 0)
);

drop trigger if exists trg_pensions_updated_at on public.pensions;
create trigger trg_pensions_updated_at
  before update on public.pensions
  for each row execute function public.set_updated_at();

comment on column public.pensions.commission_rate is '위탁 수수료율(%). 풀 위탁 25~30%, 부분 위탁 12~15% 기준. 숙소별 계약 조건에 따라 조정';

-- ---------- 예약·숙박 문의 ----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  pension_id uuid references public.pensions (id) on delete set null,
  guest_name text not null,
  phone text not null,
  email text,
  check_in date,
  check_out date,
  guests integer,
  message text,
  channel text not null default 'direct',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  landing_path text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  admin_memo text,
  reply_message text,
  replied_at timestamptz,
  quoted_amount integer,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inquiries_guest_name_len check (char_length(guest_name) between 1 and 80),
  constraint reply_len check (reply_message is null or length(reply_message) <= 2000),
  constraint inquiries_quoted_amount_positive check (quoted_amount is null or quoted_amount >= 0),
  constraint inquiries_period_order check (check_in is null or check_out is null or check_out > check_in)
);

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);
create index if not exists idx_inquiries_status on public.inquiries (status);
create index if not exists idx_inquiries_channel on public.inquiries (channel);
create index if not exists idx_inquiries_pension on public.inquiries (pension_id);
create index if not exists idx_inquiries_ip_hash on public.inquiries (ip_hash, created_at desc);

-- ---------- 방문 로그 (SNS 유입 추적) ----------
create table if not exists public.visits (
  id bigserial primary key,
  path text,
  channel text not null default 'direct',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  session_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_visits_created_at on public.visits (created_at desc);
create index if not exists idx_visits_channel on public.visits (channel);

-- ---------- 관리자 로그인 시도 (무차별 대입 방지) ----------
create table if not exists public.admin_login_attempts (
  id bigserial primary key,
  ip text not null,
  success boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_login_attempts_ip on public.admin_login_attempts (ip, created_at desc);

-- ---------- RLS: 공개 역할 전면 차단 ----------
alter table public.pensions enable row level security;
alter table public.inquiries enable row level security;
alter table public.visits enable row level security;
alter table public.admin_login_attempts enable row level security;

revoke all on public.pensions from anon, authenticated;
revoke all on public.inquiries from anon, authenticated;
revoke all on public.visits from anon, authenticated;
revoke all on public.admin_login_attempts from anon, authenticated;
revoke all on sequence public.visits_id_seq from anon, authenticated;
revoke all on sequence public.admin_login_attempts_id_seq from anon, authenticated;

-- ---------- 시드 데이터: 고라데이마을 숙박 (1호점) ----------
insert into public.pensions
  (slug, name, region, address, summary, description, amenities, rooms, base_price, commission_rate, status, is_flagship, sort_order)
values (
  'goradei',
  '고라데이마을 숙박 (1호점)',
  '강원특별자치도 횡성군 청일면 봉명리',
  '강원특별자치도 횡성군 청일면 봉명로 375-1',
  '해발 350m 산촌 마을의 숙소 8동. 가족·단체·장기 체류까지 마을이 함께 맞이합니다.',
  E'고라데이마을은 강원 횡성군 청일면 봉명리에 자리한 산촌 마을입니다. 숙박 8동(최대 80명), 체험관 60명, 마을 식당 60석을 갖추고 농촌 체험과 마을 살이를 함께 운영해 왔습니다.\n\n봉명로 여행은 이 마을의 숙박을 1호점으로 시작합니다. 예약 문의부터 도착 안내까지 한 사람이 끝까지 확인하고, 체험·식사·주변 펜션까지 한 번에 안내합니다.\n\n숙소 구성과 요금은 시기와 인원에 따라 달라집니다. 문의를 남겨 주시면 확인 후 안내드립니다.',
  array['마을 식당 60석', '체험관 60명', '주차', '산책로', '단체 모임 공간', '장기 체류 협의'],
  '[{"name":"마을 숙소 8동","capacity":"최대 80명","note":"상담 후 안내"}]'::jsonb,
  null,
  25.00,
  'published',
  true,
  0
)
on conflict (slug) do nothing;
