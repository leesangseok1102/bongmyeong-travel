import Link from "next/link";
import SiteHeader from "@/components/site-header";
import LandscapeBackdrop from "@/components/landscape-backdrop";
import PensionCard from "@/components/pension-card";
import InquiryForm from "@/components/inquiry-form";
import { getPublishedPensions } from "@/lib/data";

export const dynamic = "force-dynamic";

const STATS = [
  { value: "8동 · 80명", label: "고라데이마을 숙박 규모" },
  { value: "60명", label: "체험관 수용 인원" },
  { value: "12,500명", label: "2025년 마을 방문객" },
  { value: "해발 350m", label: "봉명리 마을 고도" },
];

const REASONS = [
  {
    title: "조용한 산촌 숙박",
    body: "서울에서 두 시간 남짓. 해발 350m 마을의 저녁은 자동차 소리보다 바람 소리가 큽니다. 가족·단체 모두 인원에 맞춰 숙소를 골라 드립니다.",
    icon: (
      <path
        d="M4 20V10.8L12 4l8 6.8V20h-5.4v-5.6H9.4V20H4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "마을이 함께하는 체험",
    body: "마을 식당 60석, 체험관 60명 규모의 공간이 있습니다. 목공·농사·숲길 산책처럼 마을 사람과 함께하는 프로그램을 준비합니다.",
    icon: (
      <path
        d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "머무는 것 이상",
    body: "숙박을 넘어 돌봄·장기 체류 프로그램을 준비하고 있습니다. 며칠이 아니라 한 철을 지내 보고 싶은 분께 맞춰 안내합니다.",
    icon: (
      <path
        d="M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    ),
  },
];

const VILLAGE_FACTS = [
  { year: "2018 · 2021 · 2023", text: "농림축산식품부 ‘으뜸촌’ 선정" },
  { year: "2024", text: "행정안전부 우수 마을기업 선정" },
  { year: "2025", text: "마을 방문객 12,500명 · 정착 주민 7명" },
  { year: "2026", text: "농촌에서 살아보기 1·2기 17가구 운영" },
];

const OWNER_SERVICES = [
  {
    title: "예약·문의 관리",
    body: "홈페이지 문의부터 확정·완료·취소 상태까지 한 화면에서 정리합니다. 응대 누락 없이 담당자가 바로 확인합니다.",
  },
  {
    title: "SNS 유입 기록",
    body: "유튜브·인스타그램·틱톡·스레드 링크마다 어느 채널에서 문의가 왔는지 자동으로 남습니다. 광고비를 어디에 쓸지 판단할 근거가 됩니다.",
  },
  {
    title: "시설·수익 요약",
    body: "펜션별 위탁 수수료율과 월 매출·수수료를 요약해 보여 드립니다. 정산 근거를 투명하게 남깁니다.",
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ pension?: string }>;
}) {
  const [params, pensions] = await Promise.all([searchParams, getPublishedPensions()]);
  const flagship = pensions.find((pension) => pension.is_flagship) ?? pensions[0];
  const others = pensions.filter((pension) => pension.id !== flagship?.id);
  const options = pensions.map((pension) => ({
    id: pension.id,
    name: pension.name,
    slug: pension.slug,
  }));

  return (
    <>
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden pb-16 pt-20 sm:pb-24 sm:pt-28">
          <LandscapeBackdrop />
          <div className="wrap relative">
            <div className="max-w-2xl animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-cream-100/25 bg-white/5 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-cream-100/90 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-clay-300" />
                강원 횡성 청일면 봉명리 · 해발 350m
              </p>
              <h1 className="mt-6 font-serif text-[2.4rem] leading-[1.25] text-cream-50 sm:text-6xl sm:leading-[1.18]">
                산골 마을에서,
                <br />
                하루를 천천히.
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-cream-100/85 sm:text-base">
                고라데이마을 숙박을 시작으로 봉명리 안의 좋은 펜션을 한곳에서 안내합니다.
                단체 숙박부터 농촌 체험, 장기 체류까지 마을 사람이 직접 확인하고 답합니다.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="#inquiry" className="btn-clay">
                  숙박 문의하기
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link
                  href="#stay"
                  className="inline-flex items-center justify-center rounded-full border border-cream-100/35 px-6 py-3 text-sm font-semibold text-cream-50 transition hover:bg-white/10"
                >
                  숙소 둘러보기
                </Link>
              </div>
            </div>

            <dl className="mt-14 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-cream-100/15 pt-8 sm:mt-20 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[11px] tracking-[0.12em] text-cream-100/60">{stat.label}</dt>
                  <dd className="mt-1.5 font-serif text-xl text-cream-50 sm:text-2xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Reasons */}
        <section className="wrap -mt-6 pb-20 sm:pb-24">
          <div className="grid gap-5 md:grid-cols-3">
            {REASONS.map((reason) => (
              <div key={reason.title} className="card p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                    {reason.icon}
                  </svg>
                </span>
                <h2 className="mt-5 font-serif text-lg font-bold text-forest-800">{reason.title}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-forest-600">{reason.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stay */}
        <section id="stay" className="scroll-mt-20 bg-cream-100/60 py-20 sm:py-24">
          <div className="wrap">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Stay</p>
                <h2 className="section-title mt-2">봉명리에서 묵을 곳</h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-forest-600">
                  지금은 고라데이마을 숙박 1호점으로 시작합니다. 봉명리 안의 좋은 펜션을 한 채씩
                  더 모시고, 예약과 응대를 한곳에서 맡습니다.
                </p>
              </div>
              <p className="text-[12px] text-forest-400">
                * 요금·객실 정보는 시범 운영 기간 중이며 상담으로 확정합니다.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {flagship && <PensionCard pension={flagship} />}
              {others.map((pension) => (
                <PensionCard key={pension.id} pension={pension} />
              ))}

              <article className="flex h-full flex-col justify-between rounded-3xl border border-dashed border-forest-300/60 bg-cream-50/60 p-6">
                <div>
                  <span className="chip !bg-white/70">제휴 펜션</span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-forest-800">
                    다음 한 채를 기다립니다
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest-600">
                    봉명리와 청일면 안에서 함께 운영할 펜션을 찾고 있습니다. 예약·홍보·시설·수익
                    관리를 맡아 드리고, 사장님은 현장에 집중하실 수 있습니다.
                  </p>
                </div>
                <ul className="mt-6 space-y-2 text-[13px] text-forest-600">
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-clay-400" />
                    위탁 범위와 수수료는 현장 규모에 맞춰 협의
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-clay-400" />
                    첫 상담은 부담 없이, 자료로 설명드립니다
                  </li>
                </ul>
                <Link href="#inquiry" className="btn-ghost mt-6 !justify-start !border-0 !px-0 !text-forest-700">
                  운영대행 상담 신청 →
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* Village */}
        <section id="village" className="scroll-mt-20 py-20 sm:py-24">
          <div className="wrap grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="eyebrow">Village</p>
              <h2 className="section-title mt-2">
                마을이 곧 숙소이고,
                <br />
                숙소가 곧 마을입니다
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-forest-600">
                봉명리는 행정구역으로는 강원 횡성군 청일면에 속한 산촌 마을입니다. 고라데이마을은
                그 안에서 숙박·체험·식사를 함께 운영해 온 마을로, 2026년부터 ‘농촌에서 살아보기’와
                돌봄 프로그램을 넓혀 가고 있습니다. 봉명리 여행은 그 경험을 바탕으로 주변 펜션까지
                같은 방식으로 운영을 맡는 일을 준비합니다.
              </p>

              <dl className="mt-8 space-y-3">
                {VILLAGE_FACTS.map((fact) => (
                  <div
                    key={fact.text}
                    className="flex flex-col gap-1 rounded-2xl border border-cream-200 bg-white/70 px-5 py-4 sm:flex-row sm:items-center sm:gap-5"
                  >
                    <dt className="w-32 shrink-0 font-serif text-[15px] font-bold text-clay-500">{fact.year}</dt>
                    <dd className="text-[14px] text-forest-700">{fact.text}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-forest-100/70 via-cream-200/50 to-transparent blur-xl" />
              <div className="card overflow-hidden">
                <div className="relative h-48 bg-forest-800">
                  <svg viewBox="0 0 480 200" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                    <circle cx="360" cy="52" r="30" fill="#f2e9da" opacity="0.4" />
                    <path d="M0 150 L70 118 L130 140 L200 104 L270 138 L340 108 L410 142 L480 116 L480 200 L0 200 Z" fill="#4c6b4e" opacity="0.55" />
                    <path d="M0 172 L80 150 L160 172 L240 148 L320 174 L400 152 L480 172 L480 200 L0 200 Z" fill="#1c2b22" />
                    <g fill="#0f1811">
                      <path d="M96 160 l12 -26 l12 26 z" />
                      <path d="M132 166 l9 -20 l9 20 z" />
                      <path d="M392 162 l12 -26 l12 26 z" />
                    </g>
                  </svg>
                </div>
                <div className="p-7">
                  <p className="font-serif text-lg leading-relaxed text-forest-800">
                    “마을에 머무는 동안 불편한 게 없도록, 예약부터 도착까지 한 사람이 끝까지
                    챙기겠습니다.”
                  </p>
                  <p className="mt-4 text-[13px] text-forest-500">
                    봉명리 여행 · 봉명고라데이 영농조합법인 운영
                  </p>
                  <div className="mt-6 grid grid-cols-3 gap-3 border-t border-cream-200 pt-5 text-center">
                    <div>
                      <p className="font-serif text-xl text-forest-800">8동</p>
                      <p className="mt-0.5 text-[11px] text-forest-400">숙박 동수</p>
                    </div>
                    <div>
                      <p className="font-serif text-xl text-forest-800">60석</p>
                      <p className="mt-0.5 text-[11px] text-forest-400">마을 식당</p>
                    </div>
                    <div>
                      <p className="font-serif text-xl text-forest-800">7명</p>
                      <p className="mt-0.5 text-[11px] text-forest-400">마을 정착 주민</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Owners */}
        <section id="owners" className="scroll-mt-20 bg-forest-800 py-20 text-cream-100 sm:py-24">
          <div className="wrap">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-clay-300">
                For Pension Owners
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-tight text-cream-50 sm:text-4xl">
                사장님은 현장에,
                <br className="hidden sm:block" />
                예약과 홍보는 저희가.
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-cream-100/80">
                펜션을 운영하다 보면 예약 응대, 채널 관리, 청소·시설까지 한 사람이 감당하기
                버겁습니다. 지금 이 사이트가 그 운영을 맡는 방식의 실제 화면입니다.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {OWNER_SERVICES.map((service, index) => (
                <div
                  key={service.title}
                  className="rounded-3xl border border-cream-100/15 bg-white/[0.06] p-7 backdrop-blur-sm"
                >
                  <span className="font-serif text-sm text-clay-300">0{index + 1}</span>
                  <h3 className="mt-3 font-serif text-lg font-bold text-cream-50">{service.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-cream-100/75">{service.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl border border-cream-100/15 bg-white/[0.04] p-7 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14px] leading-relaxed text-cream-100/85">
                위탁 범위·수수료는 펜션 규모와 현재 운영 상황을 보고 정합니다.
                <br className="hidden sm:block" />
                아래 문의 폼에 ‘운영대행 상담’이라고 적어 주시면 자료를 보내 드립니다.
              </p>
              <Link href="#inquiry" className="btn-clay shrink-0">
                운영대행 상담
              </Link>
            </div>
          </div>
        </section>

        {/* Inquiry */}
        <section id="inquiry" className="scroll-mt-20 py-20 sm:py-24">
          <div className="wrap grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow">Inquiry</p>
              <h2 className="section-title mt-2">숙박·체험 문의</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-forest-600">
                원하는 날짜와 인원을 남겨 주시면 담당자가 확인 후 연락드립니다. 단체·체험·장기
                체류·운영대행 상담도 같은 폼으로 접수됩니다.
              </p>

              <ul className="mt-8 space-y-4 text-[14px] text-forest-600">
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-50 text-[11px] font-bold text-forest-600">
                    1
                  </span>
                  문의 내용을 남깁니다.
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-50 text-[11px] font-bold text-forest-600">
                    2
                  </span>
                  담당자가 숙소·일정을 확인합니다.
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-50 text-[11px] font-bold text-forest-600">
                    3
                  </span>
                  연락처로 안내드리고 예약을 확정합니다.
                </li>
              </ul>

              <div className="mt-8 rounded-2xl border border-cream-200 bg-cream-100/70 p-5 text-[13px] leading-relaxed text-forest-600">
                <p className="font-semibold text-forest-700">운영 · 봉명고라데이 영농조합법인</p>
                <p className="mt-1">강원특별자치도 횡성군 청일면 봉명로 375-1</p>
                <p className="mt-1 text-forest-400">
                  전화 상담은 준비 중입니다. 문의 폼으로 남겨 주시면 순차적으로 연락드립니다.
                </p>
              </div>
            </div>

            <InquiryForm pensions={options} defaultPensionSlug={params.pension ?? flagship?.slug} />
          </div>
        </section>
      </main>

      <footer className="border-t border-cream-200 bg-cream-100/60 py-10">
        <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-[15px] font-bold text-forest-800">봉명리 여행</p>
            <p className="mt-1 text-[12px] text-forest-500">
              운영 · 봉명고라데이 영농조합법인 | 강원특별자치도 횡성군 청일면 봉명로 375-1
            </p>
            <p className="mt-1 text-[12px] text-forest-400">
              2027년 정식 운영을 준비하는 시범 안내 페이지입니다. 표시된 정보는 확정 전 안내용입니다.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-forest-500">
            <Link href="/#stay" className="hover:text-forest-800">
              숙박
            </Link>
            <Link href="/#owners" className="hover:text-forest-800">
              운영대행
            </Link>
            <Link href="/admin" className="text-forest-400 hover:text-forest-800">
              운영자 로그인
            </Link>
          </div>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LodgingBusiness",
            name: "봉명리 여행",
            description: "강원 횡성 청일면 봉명리의 숙박·체험 통합 안내",
            address: {
              "@type": "PostalAddress",
              streetAddress: "봉명로 375-1",
              addressLocality: "횡성군 청일면",
              addressRegion: "강원특별자치도",
              addressCountry: "KR",
            },
            areaServed: "대한민국",
          }),
        }}
      />
    </>
  );
}
