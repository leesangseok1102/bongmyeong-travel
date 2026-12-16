import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import { getPensionBySlug } from "@/lib/data";
import { formatKrw } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pension = await getPensionBySlug(slug);
  if (!pension) return { title: "숙소를 찾을 수 없습니다" };
  return {
    title: pension.name,
    description: pension.summary ?? "봉명리 여행 숙소 안내",
  };
}

export default async function PensionDetailPage({ params }: Props) {
  const { slug } = await params;
  const pension = await getPensionBySlug(slug);
  if (!pension) notFound();

  const rooms = pension.rooms ?? [];
  const amenities = pension.amenities ?? [];
  const paragraphs = (pension.description ?? pension.summary ?? "").split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <SiteHeader />
      <main className="pb-20">
        <section className="relative overflow-hidden bg-forest-800 pb-14 pt-16 text-cream-100">
          <svg viewBox="0 0 1200 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="920" cy="70" r="36" fill="#f2e9da" opacity="0.35" />
            <path d="M0 220 L120 180 L230 210 L360 158 L490 206 L620 164 L750 212 L880 170 L1010 216 L1130 176 L1200 206 L1200 300 L0 300 Z" fill="#4c6b4e" opacity="0.45" />
            <path d="M0 260 L140 236 L280 262 L420 232 L560 264 L700 234 L840 266 L980 238 L1120 266 L1200 244 L1200 300 L0 300 Z" fill="#16241c" />
          </svg>
          <div className="wrap relative">
            <nav className="text-[12px] text-cream-100/60">
              <Link href="/" className="hover:text-cream-50">
                봉명리 여행
              </Link>
              <span className="mx-2">/</span>
              <Link href="/#stay" className="hover:text-cream-50">
                숙박
              </Link>
            </nav>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {pension.is_flagship && (
                <span className="rounded-full bg-clay-500 px-2.5 py-1 text-[11px] font-semibold text-white">1호점 · 직영</span>
              )}
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-cream-100/85 backdrop-blur">
                {pension.region ?? "강원 횡성"}
              </span>
            </div>
            <h1 className="mt-4 font-serif text-3xl text-cream-50 sm:text-4xl">{pension.name}</h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-cream-100/80">
              {pension.summary ?? "봉명리 안의 조용한 숙소입니다."}
            </p>
          </div>
        </section>

        <section className="wrap -mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="card p-7 sm:p-9">
            <h2 className="font-serif text-xl font-bold text-forest-800">숙소 소개</h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-forest-600">
              {paragraphs.length > 0 ? (
                paragraphs.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)
              ) : (
                <p>숙소 소개는 준비 중입니다. 문의 주시면 자세히 안내드립니다.</p>
              )}
            </div>

            {amenities.length > 0 && (
              <>
                <h2 className="mt-10 font-serif text-xl font-bold text-forest-800">편의 시설</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {amenities.map((amenity) => (
                    <li key={amenity} className="chip !bg-cream-100 !text-forest-700">
                      {amenity}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h2 className="mt-10 font-serif text-xl font-bold text-forest-800">객실</h2>
            {rooms.length > 0 ? (
              <div className="mt-4 overflow-hidden rounded-2xl border border-cream-200">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-cream-100 text-[12px] text-forest-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">객실</th>
                      <th className="px-4 py-3 font-semibold">기준 인원</th>
                      <th className="px-4 py-3 font-semibold">요금</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {rooms.map((room) => (
                      <tr key={room.name} className="bg-white">
                        <td className="px-4 py-3 font-medium text-forest-800">{room.name}</td>
                        <td className="px-4 py-3 text-forest-600">{room.capacity ?? "상담"}</td>
                        <td className="px-4 py-3 text-forest-600">{room.note ?? "상담 후 안내"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-[14px] text-forest-500">객실 구성은 상담으로 안내드립니다.</p>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="card p-7">
              <p className="text-[12px] text-forest-400">1박 기준</p>
              <p className="mt-1 font-serif text-2xl text-forest-800">
                {pension.base_price ? `${formatKrw(pension.base_price)}~` : "상담 후 안내"}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-forest-400">
                성수기·인원·체험 프로그램에 따라 달라집니다. 시범 운영 기간에는 상담으로 확정합니다.
              </p>

              <dl className="mt-6 space-y-3 border-t border-cream-200 pt-5 text-[13px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-forest-400">주소</dt>
                  <dd className="text-right font-medium text-forest-700">{pension.address ?? "상담으로 안내"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-forest-400">문의</dt>
                  <dd className="text-right font-medium text-forest-700">
                    {pension.contact_phone ?? "홈페이지 문의 폼"}
                  </dd>
                </div>
              </dl>

              <Link href={`/?pension=${pension.slug}#inquiry`} className="btn-primary mt-6 w-full">
                숙박 문의하기
              </Link>
              <Link href="/#stay" className="btn-ghost mt-2 w-full !border-0">
                다른 숙소 보기
              </Link>
            </div>
          </aside>
        </section>
      </main>
    </>
  );
}
