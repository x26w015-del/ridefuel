/**
 * 到着判定のカード（画面で一番目立つ部分）：判定の見出しと説明、距離・時間・必要燃料・燃料代。
 */
import { Check, TriangleAlert } from "lucide-react";
import type { TripPlan } from "@/lib/fuelPlan";
import { formatYen } from "@/lib/format";
import type { Verdict, VerdictTone } from "@/lib/verdict";
import type { Route } from "@/types";

/** 判定ごとの色（背景・アイコン・見出し・区切り線） */
const TONE_STYLES: Record<
  VerdictTone,
  { card: string; icon: string; title: string; divider: string }
> = {
  ok: {
    card: "bg-go/10",
    icon: "bg-go text-onaccent",
    title: "text-go-ink",
    divider: "divide-go/20 border-go/20",
  },
  warn: {
    card: "bg-amber/12",
    icon: "bg-amber text-onaccent",
    title: "text-amber-ink",
    divider: "divide-amber/25 border-amber/25",
  },
  danger: {
    card: "bg-danger/10",
    icon: "bg-danger text-onaccent",
    title: "text-danger-ink",
    divider: "divide-danger/20 border-danger/20",
  },
};

/** 単位を小さく表示する（数字を大きく見せるため） */
const Unit = ({ children }: { children: React.ReactNode }) => (
  <span className="ml-px text-[11px] font-semibold text-muted">{children}</span>
);

/** 所要時間を「1時間58分」の形で、単位を小さくして表示する */
const durationText = (minutes: number) => {
  const hours = Math.floor(minutes / 60),
    restMinutes = Math.round(minutes % 60);
  return hours ? (
    <>
      {hours}
      <Unit>時間</Unit>
      {restMinutes}
      <Unit>分</Unit>
    </>
  ) : (
    <>
      {restMinutes}
      <Unit>分</Unit>
    </>
  );
};

export function VerdictPanel({
  verdict,
  route,
  plan,
}: {
  verdict: Verdict;
  route: Route;
  plan: TripPlan;
}) {
  const style = TONE_STYLES[verdict.tone];
  const figures = [
    [
      "距離",
      <>
        {route.distanceKm.toFixed(0)}
        <Unit>km</Unit>
      </>,
    ],
    ["時間", durationText(route.durationMin)],
    [
      "必要燃料",
      <>
        {plan.consumedLiters.toFixed(1)}
        <Unit>L</Unit>
      </>,
    ],
    ["燃料代", formatYen(plan.costYen)],
  ] as const;
  return (
    <div className={`m-2 mt-0 rounded-[20px] px-4 pb-3 pt-4 ${style.card}`} role="status">
      <div className="flex items-start gap-3">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${style.icon}`}>
          {verdict.tone === "ok" ? (
            <Check size={24} strokeWidth={3} />
          ) : (
            <TriangleAlert size={22} strokeWidth={2.5} />
          )}
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <div className={`text-[19px] font-bold leading-tight ${style.title}`}>
            {verdict.title}
          </div>
          <div className="mt-1 text-[14px] font-medium text-fg2">{verdict.detail}</div>
        </div>
      </div>
      <div
        className={`mt-3.5 grid grid-cols-4 divide-x border-t pt-3 text-center ${style.divider}`}
      >
        {figures.map(([label, value]) => (
          <div key={label} className="px-1 leading-tight">
            <div className="num whitespace-nowrap text-[18px] font-bold">{value}</div>
            <div className="mt-0.5 text-[11px] font-medium text-muted">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
