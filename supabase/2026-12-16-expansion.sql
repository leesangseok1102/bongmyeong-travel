-- ============================================================
-- 봉명리 여행 — 2026-12-16 2차 확장
--  1) 숙소 유형(stay_type) · 운영 단계(stage) · 카드 메모(memo)
--  2) 객실·사이트(units) 다중 가격 옵션
--  3) 시범 데모 숙소·객실 시드
--  4) 파트너(펜션 사업자·주택 집주인) 상담 접수 테이블
-- 적용: Supabase SQL Editor에서 이 파일 전체 실행 (여러 번 실행해도 안전)
-- ============================================================

-- ---------- 1) 숙소 유형 · 운영 단계 ----------
alter table public.pensions
  add column if not exists stay_type text not null default 'pension',
  add column if not exists stage text not null default 'open',
  add column if not exists memo text;

comment on column public.pensions.stay_type is '숙소 유형: experience(체험숙박) | pension(펜션·독채) | camping(캠핑·글램핑) | guesthouse(민박)';
comment on column public.pensions.stage is '운영 단계: open(운영 중) | preparing(오픈 준비 중) | demo(시범 데모)';

-- ---------- 2) 객실·사이트(Unit) ----------
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  pension_id uuid not null references public.pensions (id) on delete cascade,
  name text not null,
  unit_type text not null default 'room',
  capacity text,
  base_price integer,
  weekend_price integer,
  description text,
  includes text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'hidden')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint units_price_positive check (
    (base_price is null or base_price >= 0) and (weekend_price is null or weekend_price >= 0)
  )
);

comment on table public.units is '숙소별 객실·캠핑 사이트 등 개별 판매 단위와 가격';
comment on column public.units.unit_type is 'room(객실) | house(독채) | site(캠핑 사이트) | deck(데크) | glamping(글램핑)';

drop trigger if exists trg_units_updated_at on public.units;
create trigger trg_units_updated_at
  before update on public.units
  for each row execute function public.set_updated_at();

create index if not exists idx_units_pension on public.units (pension_id, sort_order);

alter table public.units enable row level security;
revoke all on public.units from anon, authenticated;

-- ---------- 3) 문의에 선택 옵션 기록 ----------
alter table public.inquiries
  add column if not exists unit_id uuid references public.units (id) on delete set null,
  add column if not exists unit_name text,
  add column if not exists unit_price integer;

create index if not exists idx_inquiries_unit on public.inquiries (unit_id);

-- ---------- 4) 기본 숙소 정보 정리 ----------
update public.pensions
   set stay_type = 'experience',
       stage = 'open',
       memo = '마을 숙박 8동 · 체험 연계'
 where slug = 'goradei';

insert into public.pensions
  (slug, name, region, address, summary, description, amenities, rooms, base_price, commission_rate, status, is_flagship, sort_order, stay_type, stage, memo)
values
  (
    'bongmyeong-camp',
    '봉명리 캠핑 · 글램핑 (시범)',
    '강원특별자치도 횡성군 청일면 봉명리',
    '강원특별자치도 횡성군 청일면 봉명리 일대',
    '계곡과 숲 사이, 데크 사이트부터 풀세팅 텐트·글램핑까지.',
    E'봉명리 계곡을 따라 오토캠핑 사이트와 글램핑 동을 배치하는 시범 구성입니다.\n\n장작·화로 사용, 반려동물 동반, 단체 캠핑까지 마을과 함께 운영할 계획입니다. 현재는 오픈 준비 중인 시범 등록으로, 실제 예약은 상담으로 안내드립니다.\n\n요금과 사이트 구성은 확정 전 예시입니다.',
    array['오토캠핑 20면', '글램핑 5동', '샤워장·화장실', '전기 사용', '주차', '반려동물 협의'],
    '[{"name":"데크 사이트","capacity":"4인","note":"예시 50,000원~"},{"name":"풀세팅 텐트","capacity":"4인","note":"예시 120,000원~"},{"name":"글램핑","capacity":"2~4인","note":"예시 150,000원~"}]'::jsonb,
    50000,
    15.00,
    'published',
    false,
    10,
    'camping',
    'demo',
    '오픈 준비 중 · 시범 등록'
  ),
  (
    'onmaeul-2',
    '온마을 펜션 (2호점 · 시범)',
    '강원특별자치도 횡성군 청일면',
    '강원특별자치도 횡성군 청일면 일대',
    '독채 2동과 마당이 있는 소형 펜션. 위탁 운영으로 관리하는 제휴 2호점 시범.',
    E'산자락 아래 독채 두 동과 넓은 마당을 가진 소형 펜션을 제휴 2호점으로 소개하는 시범 구성입니다.\n\n예약·응대·청소·시설 점검을 봉명리 여행이 맡고, 사장님은 수익과 정산 내역을 관리자 화면에서 확인하는 구조입니다. 현재는 시범 데모로, 실제 운영 정보가 아닙니다.',
    array['독채 2동', '마당·바비큐', '주차', '세탁기', '조용한 산자락'],
    '[{"name":"독채 A동","capacity":"4인","note":"예시 180,000원~"},{"name":"독채 B동","capacity":"6인","note":"예시 240,000원~"}]'::jsonb,
    180000,
    15.00,
    'published',
    false,
    20,
    'pension',
    'demo',
    '시범 데모 · 실제 운영 정보 아님'
  ),
  (
    'bongmyeong-house',
    '봉명리 독채 민박 (시범)',
    '강원특별자치도 횡성군 청일면 봉명리',
    '강원특별자치도 횡성군 청일면 봉명리',
    '마을 안 오래된 집을 고쳐 쓰는 독채 민박. 한 팀만 머무는 조용한 하룻밤.',
    E'마을 안의 오래된 집을 고쳐 한 팀만 머무는 독채 민박으로 소개하는 시범 구성입니다.\n\n아침에는 마을 식당에서, 낮에는 마을 산책과 목공 체험을 함께할 수 있습니다. 현재는 오픈 준비 중인 시범 등록입니다.',
    array['독채 한 채', '아침 식사 협의', '마을 산책', '주차', '반려동물 협의'],
    '[{"name":"독채 (한 팀)","capacity":"2~4인","note":"예시 110,000원~"}]'::jsonb,
    110000,
    15.00,
    'published',
    false,
    30,
    'guesthouse',
    'demo',
    '오픈 준비 중 · 시범 등록'
  )
on conflict (slug) do nothing;

-- ---------- 5) 객실·사이트 시드 ----------
insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '20평형 마을 숙소', 'house', '4~6인', null, null, '마을 숙소 20평형. 가족·단체 기준.', array['주방', '화장실', '온수', '주차'], 10
  from public.pensions p
 where p.slug = 'goradei'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '20평형 마을 숙소');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '10평형 신축 숙소', 'house', '2~4인', null, null, '신축 10평형. 소가족·장기 체류에 적합.', array['주방', '화장실', '온수', '주차'], 20
  from public.pensions p
 where p.slug = 'goradei'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '10평형 신축 숙소');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '데크 사이트 (텐트 미포함)', 'site', '4인', 50000, 70000, '데크와 전기만 제공됩니다. 텐트·장비는 직접 준비해 주세요.', array['데크', '전기', '주차'], 10
  from public.pensions p
 where p.slug = 'bongmyeong-camp'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '데크 사이트 (텐트 미포함)');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '풀세팅 텐트 사이트 (장비 포함)', 'site', '4인', 120000, 150000, '텐트·침구·테이블·랜턴까지 세팅되어 도착하면 바로 쉴 수 있습니다.', array['텐트', '침구', '테이블', '랜턴', '전기'], 20
  from public.pensions p
 where p.slug = 'bongmyeong-camp'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '풀세팅 텐트 사이트 (장비 포함)');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '글램핑 (침구·난방 포함)', 'glamping', '2~4인', 150000, 180000, '침구와 난방이 갖춰진 글램핑 동. 사계절 이용을 목표로 합니다.', array['침구', '난방', '화장실', '전기'], 30
  from public.pensions p
 where p.slug = 'bongmyeong-camp'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '글램핑 (침구·난방 포함)');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '독채 A동', 'house', '4인', 180000, 220000, '마당이 딸린 독채. 소가족 기준.', array['주방', '화장실', '마당', '바비큐'], 10
  from public.pensions p
 where p.slug = 'onmaeul-2'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '독채 A동');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '독채 B동', 'house', '6인', 240000, 290000, '넓은 거실과 마당. 단체·가족 모임에 적합.', array['주방', '화장실 2', '마당', '바비큐'], 20
  from public.pensions p
 where p.slug = 'onmaeul-2'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '독채 B동');

insert into public.units (pension_id, name, unit_type, capacity, base_price, weekend_price, description, includes, sort_order)
select p.id, '독채 (한 팀)', 'house', '2~4인', 110000, 130000, '한 팀만 머무는 독채 민박. 아침 식사는 협의.', array['주방', '화장실', '마당'], 10
  from public.pensions p
 where p.slug = 'bongmyeong-house'
   and not exists (select 1 from public.units u where u.pension_id = p.id and u.name = '독채 (한 팀)');

-- ---------- 6) 파트너(위탁·제휴) 상담 접수 ----------
create table if not exists public.partner_inquiries (
  id uuid primary key default gen_random_uuid(),
  partner_type text not null default 'pension',
  business_name text,
  location text,
  rooms integer,
  contact_name text not null,
  phone text not null,
  email text,
  services text[] not null default '{}',
  message text,
  channel text not null default 'direct',
  status text not null default 'new' check (status in ('new', 'contacted', 'proposal', 'contracted', 'closed')),
  admin_memo text,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_partner_inquiries_updated_at on public.partner_inquiries;
create trigger trg_partner_inquiries_updated_at
  before update on public.partner_inquiries
  for each row execute function public.set_updated_at();

create index if not exists idx_partner_inquiries_created_at on public.partner_inquiries (created_at desc);
create index if not exists idx_partner_inquiries_status on public.partner_inquiries (status);

alter table public.partner_inquiries enable row level security;
revoke all on public.partner_inquiries from anon, authenticated;
