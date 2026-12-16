/**
 * スタンド1軒のカード。左に店名・距離・着いた時の残量、右に価格（押すと価格入力）と満タン金額。
 */
import { Check, Fuel } from "lucide-react";
import { BRAND_COLOR } from "@/lib/brands";
import { formatDistance, formatYen } from "@/lib/format";
import type { StationEvaluation } from "@/lib/stationRanking";
import { TapButton } from "../ui/TapButton";

/** タグの種類 */
export type StationBadge = "おすすめ" | "最安" | "寄りやすい" | "届かない" | "営業時間外";

/** タグの色（淡い背景＋濃い文字） */
const BADGE_STYLES: Record<StationBadge, string> = {
  おすすめ: "bg-accent/10 text-accent",
  最安: "bg-go/12 text-go-ink",
  寄りやすい: "bg-fg/[.06] text-fg2",
  届かない: "bg-danger/10 text-danger-ink",
  営業時間外: "bg-fg/[.06] text-muted",
};

/** 着いた時の残量の文字色：8%未満＝赤 / 20%以下＝アンバー */
const arrivalTextColor = (percent: number) =>
  percent < 8 ? "text-danger-ink" : percent <= 20 ? "text-amber-ink" : "text-fg2";

export function StationCard({
  evaluation,
  selected,
  badge,
  onSelect,
  onEditPrice,
}: {
  evaluation: StationEvaluation;
  selected: boolean;
  badge: StationBadge | null;
  onSelect: () => void;
  onEditPrice: () => void;
}) {
  const { station } = evaluation;
  const usable = evaluation.reachable && evaluation.open;
  const arrivalPercent = Math.max(0, Math.round(evaluation.arrivalPercent));
  return (
    <li
      className={`flex items-stretch gap-2 rounded-2xl bg-panel p-1.5 shadow-card ${selected ? "ring-2 ring-accent" : ""} ${usable ? "" : "opacity-60"}`}
    >
      {/* 左側：押すとこのスタンドを選ぶ */}
      <button
        disabled={!usable}
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`${station.name}で給油する`}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-xl py-2 pl-2.5 text-left"
      >
        <span
          className="relative mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#fff]"
          style={{ background: BRAND_COLOR[station.brand] ?? BRAND_COLOR["その他"] }}
        >
          <Fuel size={18} />
          {selected && (
            <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-accent text-onaccent ring-2 ring-panel">
              <Check size={12} strokeWidth={3.5} />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          {badge && (
            <span
              className={`mb-1 inline-block rounded-full px-2 py-px text-[11px] font-semibold ${BADGE_STYLES[badge]}`}
            >
              {badge}
            </span>
          )}
          <span className="block truncate text-[15px] font-bold">{station.name}</span>
          <span className="mt-1 block truncate text-[12px] text-muted">
            <b className="num text-[14px] font-semibold text-fg2">
              {formatDistance(evaluation.distanceToStationKm)}
            </b>{" "}
            先・迂回 <b className="num text-[14px] font-semibold text-fg2">+{station.detourKm}km</b>
          </span>
          <span className="mt-0.5 block text-[12px] text-muted">
            到着時の残量{" "}
            <b className={`num text-[14px] font-semibold ${arrivalTextColor(arrivalPercent)}`}>
              {arrivalPercent}%
            </b>
          </span>
        </span>
      </button>
      {/* 右側：価格（押すと価格を入力）と満タン金額 */}
      <div className="flex w-[112px] shrink-0 flex-col items-stretch justify-center gap-1.5 py-1 pr-1">
        <TapButton
          onClick={onEditPrice}
          aria-label={`${station.name}の価格を登録・変更`}
          className="flex h-10 items-center justify-center gap-0.5 rounded-full bg-panel2 px-2 leading-none"
        >
          {!evaluation.knownPrice && (
            <span className="mr-1 shrink-0 whitespace-nowrap rounded-full bg-amber/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-ink">
              参考
            </span>
          )}
          <span className={`num text-[18px] font-bold ${evaluation.knownPrice ? "" : "text-fg2"}`}>
            {Math.round(evaluation.knownPrice ?? evaluation.unitPrice)}
          </span>
          <span className="whitespace-nowrap text-[10px] font-medium text-muted">円/L</span>
        </TapButton>
        <button
          disabled={!usable}
          onClick={onSelect}
          tabIndex={-1}
          aria-hidden
          className="flex h-10 flex-col items-center justify-center rounded-full bg-go/10 leading-none"
        >
          <span className="num text-[14px] font-bold text-go-ink">
            {formatYen(evaluation.refillCostYen)}
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-muted">
            満タン約{evaluation.refillLiters.toFixed(1)}L
          </span>
        </button>
      </div>
    </li>
  );
}
