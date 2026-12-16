"use client";

import { useMemo, useState } from "react";
import { CHANNEL_COOKIE } from "@/components/channel-tracker";
import { formatKrw } from "@/lib/format";

type UnitOption = {
  id: string;
  name: string;
  capacity: string | null;
  base_price: number | null;
  weekend_price: number | null;
  unit_type: string;
};

export type PensionOption = {
  id: string;
  name: string;
  slug: string;
  units: UnitOption[];
};

type Props = {
  pensions: PensionOption[];
  defaultPensionSlug?: string;
  defaultUnitId?: string;
};

type State =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "done"; receipt: string; pensionName: string; unitName: string | null };

function readChannelCookie(): Record<string, unknown> {
  if (typeof document === "undefined") return {};
  const prefix = `${CHANNEL_COOKIE}=`;
  for (const part of document.cookie.split(";")) {
    const value = part.trim();
    if (value.startsWith(prefix)) {
      try {
        return JSON.parse(decodeURIComponent(value.slice(prefix.length))) as Record<string, unknown>;
      } catch {
        return {};
      }
    }
  }
  return {};
}

export default function InquiryForm({ pensions, defaultPensionSlug, defaultUnitId }: Props) {
  const initialPensionId = useMemo(() => {
    const matched = pensions.find((pension) => pension.slug === defaultPensionSlug);
    return matched?.id ?? "";
  }, [pensions, defaultPensionSlug]);

  const [pensionId, setPensionId] = useState(initialPensionId);
  const [unitId, setUnitId] = useState(defaultUnitId ?? "");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const selectedPension = pensions.find((pension) => pension.id === pensionId) ?? null;
  const units = selectedPension?.units ?? [];
  const selectedUnit = units.find((unit) => unit.id === unitId) ?? null;

  function onPensionChange(value: string) {
    setPensionId(value);
    setUnitId("");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const channel = readChannelCookie();

    const payload = {
      pensionId,
      unitId,
      guestName: String(formData.get("guestName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      checkIn: String(formData.get("checkIn") ?? ""),
      checkOut: String(formData.get("checkOut") ?? ""),
      guests: String(formData.get("guests") ?? ""),
      message: String(formData.get("message") ?? ""),
      consent: formData.get("consent") === "on",
      website: String(formData.get("website") ?? ""),
      channel: channel.channel ?? "direct",
      utmSource: channel.utmSource ?? null,
      utmMedium: channel.utmMedium ?? null,
      utmCampaign: channel.utmCampaign ?? null,
      referrer: channel.referrer ?? null,
      landingPath: channel.landingPath ?? null,
    };

    setSubmitting(true);
    setState({ kind: "idle" });

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok?: boolean; id?: string; error?: string };

      if (!response.ok || !result.ok) {
        setState({ kind: "error", message: result.error ?? "접수에 실패했습니다. 잠시 후 다시 시도해 주세요." });
        return;
      }

      const receipt = (result.id ?? "").replace(/-/g, "").slice(0, 8).toUpperCase();
      setState({
        kind: "done",
        receipt,
        pensionName: selectedPension?.name ?? "숙소 미지정",
        unitName: selectedUnit?.name ?? null,
      });
      form.reset();
      setUnitId("");
      setPensionId("");
    } catch {
      setState({ kind: "error", message: "네트워크 오류로 접수하지 못했습니다. 잠시 후 다시 시도해 주세요." });
    } finally {
      setSubmitting(false);
    }
  }

  if (state.kind === "done") {
    return (
      <div className="card flex flex-col items-center px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-100 text-forest-700">
          <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="mt-5 font-serif text-2xl font-bold text-forest-800">문의가 접수되었습니다</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-forest-600">
          {state.pensionName}
          {state.unitName ? ` · ${state.unitName}` : ""} 문의로 접수했습니다. 남겨 주신 연락처로 확인 후
          순차적으로 연락드리겠습니다.
        </p>
        {state.receipt && (
          <p className="mt-4 rounded-full bg-cream-100 px-4 py-2 text-[13px] font-semibold text-forest-700">
            접수번호 {state.receipt}
          </p>
        )}
        <button type="button" onClick={() => setState({ kind: "idle" })} className="btn-ghost mt-6 !py-2.5">
          새 문의 작성
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="pensionId">
            숙소
          </label>
          <select
            id="pensionId"
            name="pensionId"
            value={pensionId}
            onChange={(event) => onPensionChange(event.target.value)}
            className="field"
          >
            <option value="">상담 후 결정할게요</option>
            {pensions.map((pension) => (
              <option key={pension.id} value={pension.id}>
                {pension.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="unitId">
            객실 · 사이트 옵션
          </label>
          <select
            id="unitId"
            name="unitId"
            value={unitId}
            onChange={(event) => setUnitId(event.target.value)}
            className="field disabled:bg-cream-100 disabled:text-forest-400"
            disabled={units.length === 0}
          >
            <option value="">{units.length === 0 ? "숙소를 먼저 선택해 주세요" : "옵션 상담"}</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
                {unit.base_price ? ` · ${formatKrw(unit.base_price)}~` : " · 상담"}
              </option>
            ))}
          </select>
          {selectedUnit && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-forest-500">
              {selectedUnit.capacity ? `${selectedUnit.capacity} 기준 · ` : ""}
              {selectedUnit.base_price ? `주중 ${formatKrw(selectedUnit.base_price)}` : "요금 상담"}
              {selectedUnit.weekend_price ? ` / 주말 ${formatKrw(selectedUnit.weekend_price)}` : ""}
            </p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="guestName">
            성함 <span className="text-clay-500">*</span>
          </label>
          <input id="guestName" name="guestName" required maxLength={40} className="field" placeholder="홍길동" autoComplete="name" />
        </div>

        <div>
          <label className="label" htmlFor="phone">
            연락처 <span className="text-clay-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            required
            inputMode="tel"
            maxLength={20}
            className="field"
            placeholder="010-0000-0000"
            autoComplete="tel"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="email">
            이메일 <span className="text-forest-400">(선택)</span>
          </label>
          <input id="email" name="email" type="email" maxLength={120} className="field" placeholder="name@example.com" autoComplete="email" />
        </div>

        <div>
          <label className="label" htmlFor="checkIn">
            체크인
          </label>
          <input id="checkIn" name="checkIn" type="date" min={today} className="field" />
        </div>

        <div>
          <label className="label" htmlFor="checkOut">
            체크아웃
          </label>
          <input id="checkOut" name="checkOut" type="date" min={today} className="field" />
        </div>

        <div>
          <label className="label" htmlFor="guests">
            인원
          </label>
          <input id="guests" name="guests" type="number" min={1} max={80} defaultValue={2} className="field" />
        </div>

        <div className="flex items-end">
          <p className="pb-1 text-[12px] leading-relaxed text-forest-400">
            캠핑은 사이트 1면 기준으로 접수됩니다.
          </p>
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="message">
            요청사항
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            maxLength={1000}
            className="field resize-y"
            placeholder="이용 인원, 원하는 체험, 도착 시간 등 편하게 적어 주세요."
          />
        </div>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <label className="sm:col-span-2 flex items-start gap-2.5 text-[13px] leading-relaxed text-forest-600">
          <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 rounded border-cream-300 text-forest-700 focus:ring-forest-500" />
          <span>
            문의 응대를 위해 이름·연락처를 수집합니다. 응대 완료 후 1년간 보관하고 파기합니다.
            <span className="text-clay-500"> *</span>
          </span>
        </label>
      </div>

      {state.kind === "error" && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full !py-3.5 disabled:opacity-60">
        {submitting ? "접수 중..." : "숙박 문의 보내기"}
      </button>
      <p className="mt-3 text-center text-[12px] text-forest-400">
        이 폼은 시범 운영 중이며, 접수 후 담당자가 직접 확인합니다.
      </p>
    </form>
  );
}
