"use client";

import { useMemo, useState } from "react";
import type { Pension } from "@/lib/types";
import PensionCard from "@/components/pension-card";
import { STAY_TYPE_OPTIONS } from "@/lib/stay";

export default function PensionGrid({ pensions }: { pensions: Pension[] }) {
  const [filter, setFilter] = useState<string>("all");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: pensions.length };
    for (const pension of pensions) {
      const key = pension.stay_type ?? "pension";
      map[key] = (map[key] ?? 0) + 1;
    }
    return map;
  }, [pensions]);

  const visible = useMemo(
    () => (filter === "all" ? pensions : pensions.filter((pension) => (pension.stay_type ?? "pension") === filter)),
    [filter, pensions],
  );

  return (
    <div>
      <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition ${
            filter === "all" ? "bg-forest-700 text-cream-50" : "bg-white text-forest-600 ring-1 ring-cream-300 hover:bg-cream-100"
          }`}
        >
          전체 {counts.all}
        </button>
        {STAY_TYPE_OPTIONS.map((option) => {
          const count = counts[option.value] ?? 0;
          if (count === 0) return null;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                filter === option.value
                  ? "bg-forest-700 text-cream-50"
                  : "bg-white text-forest-600 ring-1 ring-cream-300 hover:bg-cream-100"
              }`}
            >
              {option.label} {count}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-cream-300 bg-white/60 px-6 py-14 text-center">
          <p className="text-[14px] font-semibold text-forest-700">아직 이 유형의 숙소를 준비 중입니다.</p>
          <p className="mt-1.5 text-[12px] text-forest-400">다른 유형을 선택하시거나 문의를 남겨 주세요.</p>
        </div>
      ) : (
        <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((pension) => (
            <PensionCard key={pension.id} pension={pension} />
          ))}
        </div>
      )}
    </div>
  );
}
