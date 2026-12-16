import type { Metadata } from "next";
import { getRevenueSummary } from "@/lib/data";
import { formatKrw, formatNumber, monthInSeoul } from "@/lib/format";
import { updateCommissionRate } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "수익·수수료",
  robots: { index: false, follow: false },
};

export default async function AdminRevenuePage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; updated?: string; error?: string }>;
}) {
  const params = await searchParams;
  const month = params.month && /^\d{4}-\d{2}$/.test(params.month) ? params.month : monthInSeoul();
  const rows = await getRevenueSummary(month);

  const totalBookings = rows.reduce((sum, row) => sum + row.bookings, 0);
  const totalSales = rows.reduce((sum, row) => sum + row.grossSales, 0);
  const totalCommission = rows.reduce((sum, row) => sum + row.commissionAmount, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay-500">Revenue</p>
          <h1 className="mt-1.5 font-serif text-2xl text-forest-900 sm:text-3xl">수익·수수료 요약</h1>
          <p className="mt-1.5 text-[13px] text-forest-500">
            확정·완료 문의 중 견적 금액이 입력된 건을 기준으로 계산합니다.
          </p>
        </div>

        <form method="get" className="flex items-center gap-2">
          <input
            type="month"
            name="month"
            defaultValue={month}
            className="field !w-auto !py-2.5 text-[13px]"
            aria-label="조회 월"
          />
          <button type="submit" className="rounded-xl bg-forest-700 px-4 py-2.5 text-[12px] font-semibold text-cream-50">
            조회
          </button>
        </form>
      </header>

      {params.updated && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-[13px] text-emerald-800">
          수수료율을 저장했습니다.
        </p>
      )}
      {params.error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-[13px] text-red-700">
          0~100 사이 수수료율을 입력해 주세요.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-[12px] text-forest-500">확정·완료 예약</p>
          <p className="mt-2 font-serif text-3xl text-forest-900">{formatNumber(totalBookings)}건</p>
        </div>
        <div className="card p-5">
          <p className="text-[12px] text-forest-500">매출 합계</p>
          <p className="mt-2 font-serif text-3xl text-forest-900">{formatKrw(totalSales)}</p>
        </div>
        <div className="card p-5">
          <p className="text-[12px] text-forest-500">위탁 수수료 합계</p>
          <p className="mt-2 font-serif text-3xl text-clay-600">{formatKrw(totalCommission)}</p>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-cream-200 px-5 py-4">
          <h2 className="font-serif text-lg font-bold text-forest-900">{month} 펜션별 요약</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="bg-cream-100/80 text-[12px] text-forest-500">
              <tr>
                <th className="px-5 py-3 font-semibold">펜션</th>
                <th className="px-5 py-3 font-semibold">예약</th>
                <th className="px-5 py-3 font-semibold">매출</th>
                <th className="px-5 py-3 font-semibold">수수료율</th>
                <th className="px-5 py-3 font-semibold">수수료</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-forest-400">
                    등록된 펜션이 없습니다. 펜션 관리에서 먼저 등록해 주세요.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.pension.id} className="bg-white">
                    <td className="px-5 py-3">
                      <span className="font-medium text-forest-800">{row.pension.name}</span>
                      <span className="mt-0.5 block text-[11px] text-forest-400">
                        /{row.pension.slug} · {row.pension.status === "published" ? "공개" : row.pension.status === "draft" ? "임시" : "보관"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-forest-700">{row.bookings}건</td>
                    <td className="px-5 py-3 text-forest-700">{formatKrw(row.grossSales)}</td>
                    <td className="px-5 py-3">
                      <form action={updateCommissionRate} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={row.pension.id} />
                        <input
                          name="commissionRate"
                          defaultValue={row.commissionRate}
                          inputMode="decimal"
                          className="field !w-20 !py-1.5 text-[12px]"
                          aria-label={`${row.pension.name} 수수료율`}
                        />
                        <span className="text-forest-500">%</span>
                        <button type="submit" className="rounded-lg border border-cream-300 px-2 py-1 text-[11px] font-semibold text-forest-600 hover:bg-cream-100">
                          저장
                        </button>
                      </form>
                    </td>
                    <td className="px-5 py-3 font-semibold text-clay-600">{formatKrw(row.commissionAmount)}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-cream-100/60 text-[13px] font-semibold text-forest-800">
              <tr>
                <td className="px-5 py-3">합계</td>
                <td className="px-5 py-3">{totalBookings}건</td>
                <td className="px-5 py-3">{formatKrw(totalSales)}</td>
                <td className="px-5 py-3">-</td>
                <td className="px-5 py-3 text-clay-600">{formatKrw(totalCommission)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="rounded-2xl border border-cream-200 bg-white px-5 py-4 text-[12px] leading-relaxed text-forest-500">
        <p className="font-semibold text-forest-700">계산 기준</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>해당 월에 접수된 문의 중 상태가 ‘확정’ 또는 ‘완료’이고 견적 금액이 입력된 건만 집계합니다.</li>
          <li>수수료 = 매출 × 펜션별 수수료율. 실제 정산 시에는 계약서의 정산 기준(부가세 포함 여부 등)을 따릅니다.</li>
          <li>견적 금액은 예약·문의 탭의 각 문의 상세에서 입력·수정할 수 있습니다.</li>
        </ul>
      </div>
    </div>
  );
}
