import Link from "next/link";
import type { Pension } from "@/lib/types";
import { formatKrw } from "@/lib/format";

export default function PensionCard({ pension }: { pension: Pension }) {
  const rooms = pension.rooms ?? [];
  const amenities = (pension.amenities ?? []).slice(0, 4);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft">
      <div className="relative h-40 overflow-hidden bg-forest-800">
        <svg viewBox="0 0 400 160" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={`pc-${pension.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c4232" />
              <stop offset="100%" stopColor="#16241c" />
            </linearGradient>
          </defs>
          <rect width="400" height="160" fill={`url(#pc-${pension.id})`} />
          <circle cx="310" cy="44" r="26" fill="#f2e9da" opacity="0.35" />
          <path d="M0 120 L60 96 L110 112 L170 86 L230 110 L290 88 L350 112 L400 96 L400 160 L0 160 Z" fill="#4c6b4e" opacity="0.5" />
          <path d="M0 140 L70 122 L140 140 L210 120 L280 142 L350 124 L400 140 L400 160 L0 160 Z" fill="#1c2b22" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {pension.is_flagship && (
            <span className="rounded-full bg-clay-500/95 px-2.5 py-1 text-[11px] font-semibold text-white">
              1호점 · 직영
            </span>
          )}
          <span className="rounded-full bg-cream-50/15 px-2.5 py-1 text-[11px] font-medium text-cream-100 backdrop-blur">
            {pension.region ?? "강원 횡성"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-xl font-bold text-forest-800">{pension.name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-forest-600">
          {pension.summary ?? "봉명리 안의 조용한 숙소입니다."}
        </p>

        {amenities.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {amenities.map((amenity) => (
              <li key={amenity} className="chip">
                {amenity}
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-cream-200 pt-4 text-[13px]">
          <div>
            <dt className="text-forest-400">객실</dt>
            <dd className="mt-0.5 font-semibold text-forest-700">
              {rooms.length > 0 ? `${rooms.length}개 타입` : "상담 후 안내"}
            </dd>
          </div>
          <div>
            <dt className="text-forest-400">요금</dt>
            <dd className="mt-0.5 font-semibold text-forest-700">
              {pension.base_price ? `${formatKrw(pension.base_price)}~` : "상담 후 안내"}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex items-center gap-2">
          <Link
            href={`/pensions/${pension.slug}`}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-forest-300/70 px-4 py-2.5 text-[13px] font-semibold text-forest-700 transition hover:border-forest-500 hover:bg-forest-50"
          >
            자세히 보기
          </Link>
          <Link
            href={`/?pension=${pension.slug}#inquiry`}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-forest-700 px-4 py-2.5 text-[13px] font-semibold text-cream-50 transition hover:bg-forest-800"
          >
            문의하기
          </Link>
        </div>
      </div>
    </article>
  );
}
