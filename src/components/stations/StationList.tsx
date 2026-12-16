/**
 * 「給油スタンド」の欄：並べ替え、「給油なしで出発」、
 * スタンドのカード一覧（5件ずつ「もっと見る」）。
 * 検索中・エラー・0件のときの表示もここで行う。
 */
import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  LocateFixed,
  RefreshCw,
  Route as RouteIcon,
  WifiOff,
} from "lucide-react";
import { REFERENCE_PRICE, REFERENCE_PRICE_NOTE } from "@/data/referencePrices";
import type { StationSearchMode, StationSearchState } from "@/hooks/useStations";
import {
  pickHighlights,
  sortStations,
  type StationEvaluation,
  type StationSort,
} from "@/lib/stationRanking";
import { SOURCE_LABEL } from "@/lib/stationSearch";
import { FUEL_LABEL, type FuelType, type Station } from "@/types";
import { TapButton } from "../ui/TapButton";
import { StationCard, type StationBadge } from "./StationCard";

/** 最初に表示する件数（「もっと見る」で2倍ずつ増やす） */
const PAGE_SIZE = 5;
const SORT_OPTIONS: [StationSort, string][] = [
  ["best", "おすすめ"],
  ["cheap", "安い順"],
  ["easy", "寄りやすい順"],
];

/** 選択中なら青い丸にチェック、そうでなければ空の丸 */
function SelectionCircle({ selected }: { selected: boolean }) {
  return selected ? (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-onaccent">
      <Check size={15} strokeWidth={3.2} />
    </span>
  ) : (
    <span className="h-6 w-6 shrink-0 rounded-full border-2 border-subtle/60" />
  );
}

export function StationList({
  searchState,
  evaluations,
  fuel,
  selectedId,
  departWithoutRefuel,
  needsRefuel,
  onSelect,
  onDepartWithoutRefuel,
  onEditPrice,
  onChangeMode,
  onRetry,
}: {
  searchState: StationSearchState;
  evaluations: StationEvaluation[];
  fuel: FuelType;
  selectedId: string | null;
  departWithoutRefuel: boolean;
  needsRefuel: boolean;
  onSelect: (station: Station) => void;
  onDepartWithoutRefuel: () => void;
  onEditPrice: (station: Station) => void;
  onChangeMode: (mode: StationSearchMode) => void;
  onRetry: () => void;
}) {
  const [sort, setSort] = useState<StationSort>("best");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  // 並べ替えたり検索し直したりしたら、最初の5件の表示に戻す
  useEffect(() => setVisibleCount(PAGE_SIZE), [sort, searchState.stations]);

  const { bestId, cheapestId, easiestId } = pickHighlights(evaluations);
  const sorted = sortStations(evaluations, sort);
  // 先頭の数件だけ表示する。選んだ店が後ろの方にあっても見えるように足す
  const visible = sorted.slice(0, visibleCount);
  const selected = sorted.find((evaluation) => evaluation.station.id === selectedId);
  if (selected && !visible.includes(selected)) visible.push(selected);
  const hiddenCount = sorted.length - visible.length;

  /** カードに付けるタグ（行けない理由があればそれを優先） */
  const badgeFor = (evaluation: StationEvaluation): StationBadge | null => {
    const id = evaluation.station.id;
    if (!evaluation.reachable) return "届かない";
    if (!evaluation.open) return "営業時間外";
    if (id === bestId) return "おすすめ";
    if (id === cheapestId) return "最安";
    if (id === easiestId) return "寄りやすい";
    return null;
  };

  return (
    <div>
      {/* 並べ替え（iOS 風のセグメント）と検索範囲の切り替え */}
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-3 gap-0.5 rounded-xl bg-well p-[3px]" role="tablist">
          {SORT_OPTIONS.map(([key, label]) => (
            <TapButton
              key={key}
              role="tab"
              aria-selected={sort === key}
              onClick={() => setSort(key)}
              className={`h-9 rounded-[9px] text-[13px] font-semibold ${sort === key ? "bg-panel text-fg shadow-card" : "text-muted"}`}
            >
              {label}
            </TapButton>
          ))}
        </div>
        <TapButton
          onClick={() => onChangeMode(searchState.mode === "route" ? "near" : "route")}
          className="flex h-10 shrink-0 items-center gap-1 rounded-full px-2 text-[13px] font-semibold text-accent"
        >
          {searchState.mode === "route" ? (
            <>
              <LocateFixed size={15} />
              現在地周辺
            </>
          ) : (
            <>
              <RouteIcon size={15} />
              ルート沿い
            </>
          )}
        </TapButton>
      </div>

      {/* 給油なしで出発 */}
      <button
        onClick={onDepartWithoutRefuel}
        aria-pressed={departWithoutRefuel}
        className={`mt-3 flex min-h-[60px] w-full items-center gap-3 rounded-2xl bg-panel px-4 text-left shadow-card ${departWithoutRefuel ? "ring-2 ring-accent" : ""}`}
      >
        <SelectionCircle selected={departWithoutRefuel} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[15px] font-semibold">給油なしで出発</span>
          <span
            className={`mt-0.5 block text-[12px] ${needsRefuel ? "font-semibold text-danger-ink" : "text-muted"}`}
          >
            {needsRefuel ? "このままでは目的地まで届きません" : "今の残量で目的地まで行けます"}
          </span>
        </span>
      </button>

      {searchState.status === "loading" && (
        <ul className="mt-2.5 flex flex-col gap-2.5" aria-busy="true" aria-label="スタンドを検索中">
          {Array.from({ length: 3 }, (_, index) => (
            <li
              key={index}
              className="flex h-[92px] animate-pulse items-center gap-3 rounded-2xl bg-panel px-4 shadow-card"
            >
              <div className="h-10 w-10 rounded-xl bg-panel2" />
              <div className="flex-1">
                <div className="h-3.5 w-2/3 rounded bg-panel2" />
                <div className="mt-2.5 h-3 w-1/2 rounded bg-panel2" />
              </div>
              <div className="h-8 w-16 rounded-full bg-panel2" />
            </li>
          ))}
        </ul>
      )}
      {searchState.status === "error" && (
        <div className="mt-2.5 rounded-2xl bg-panel px-5 py-6 text-center shadow-card">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-danger/10">
            <WifiOff size={22} className="text-danger" />
          </span>
          <div className="mt-2.5 text-[16px] font-bold">スタンド情報を取得できませんでした</div>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{searchState.error}</p>
          <TapButton
            onClick={onRetry}
            className="mx-auto mt-4 flex h-12 items-center gap-1.5 rounded-full bg-accent px-6 text-[15px] font-semibold text-onaccent"
          >
            <RefreshCw size={16} />
            再検索
          </TapButton>
        </div>
      )}
      {searchState.status === "ok" && evaluations.length === 0 && (
        <div className="mt-2.5 rounded-2xl bg-panel px-5 py-6 text-center text-[14px] text-muted shadow-card">
          スタンドが見つかりませんでした
          <TapButton
            onClick={onRetry}
            className="mx-auto mt-3 flex h-11 items-center gap-1.5 rounded-full bg-panel2 px-5 text-[14px] font-semibold text-fg2"
          >
            <RefreshCw size={15} />
            再検索
          </TapButton>
        </div>
      )}
      {searchState.status === "ok" && (
        <ul className="mt-2.5 flex flex-col gap-2.5">
          {visible.map((evaluation) => (
            <StationCard
              key={evaluation.station.id}
              evaluation={evaluation}
              selected={selectedId === evaluation.station.id}
              badge={badgeFor(evaluation)}
              onSelect={() => onSelect(evaluation.station)}
              onEditPrice={() => onEditPrice(evaluation.station)}
            />
          ))}
          {hiddenCount > 0 && (
            <li>
              <TapButton
                onClick={() => setVisibleCount(visibleCount + PAGE_SIZE * 2)}
                className="flex h-12 w-full items-center justify-center gap-1 rounded-2xl text-[15px] font-semibold text-accent"
              >
                もっと見る
                <span className="text-[13px] font-medium text-muted">（残り{hiddenCount}件）</span>
                <ChevronDown size={17} />
              </TapButton>
            </li>
          )}
        </ul>
      )}

      <p className="mt-3 px-1 text-[11px] leading-relaxed text-subtle">
        {searchState.status === "ok" && (
          <>
            {searchState.mode === "route" ? "ルート沿い2km以内" : "現在地から5km以内"}の実在店舗{" "}
            {evaluations.length}件（{searchState.source ? SOURCE_LABEL[searchState.source] : ""}）。
          </>
        )}
        価格がない店は参考価格 {FUEL_LABEL[fuel]} ¥{REFERENCE_PRICE[fuel]}（{REFERENCE_PRICE_NOTE}
        ）で計算。給油の金額は満タンにした場合の目安です。
      </p>
    </div>
  );
}
