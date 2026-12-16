/**
 * 行き先を選ぶ画面（全画面）：出発地・目的地の入力、最近の検索、日帰りツーリング定番コース。
 */
import { useEffect, useState } from "react";
import { ArrowUpDown, ChevronLeft, Clock, LocateFixed, Mountain, Search } from "lucide-react";
import { CLASSIC_COURSES } from "@/data/courses";
import { formatYen } from "@/lib/format";
import { judgeReach, REACH_LABELS } from "@/lib/fuelPlan";
import type { HistoryItem, Vehicle } from "@/types";
import { TapButton } from "../ui/TapButton";

/** 一覧のまとまり（見出し＋白いカード） */
function ListSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-5">
      <h2 className="mb-2 flex items-center gap-1.5 px-5 text-[13px] font-semibold text-muted">
        {icon}
        {title}
      </h2>
      <ul className="mx-4 overflow-hidden rounded-2xl bg-panel shadow-card">{children}</ul>
    </section>
  );
}

/** 一覧の1行（押すとその区間で検索する） */
function ListRow({
  title,
  subtitle,
  right,
  onClick,
}: {
  title: string;
  subtitle: string;
  right: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <li className="border-b border-line last:border-0">
      <button
        onClick={onClick}
        className="flex min-h-[60px] w-full items-center gap-3 px-4 text-left active:bg-panel2"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-semibold">{title}</span>
          <span className="block truncate text-[12px] text-muted">{subtitle}</span>
        </span>
        {right}
      </button>
    </li>
  );
}

/** vehicle・fuelLiters・unitPrice は、定番コースの「行けるか」と燃料代の表示に使う */
export function DestinationPicker({
  open,
  onClose,
  origin,
  destination,
  onUseCurrentLocation,
  isLocating,
  history,
  onSearch,
  fuelLiters,
  vehicle,
  unitPrice,
}: {
  open: boolean;
  onClose: () => void;
  origin: string;
  destination: string;
  onUseCurrentLocation: (setPlace: (place: string) => void) => void;
  isLocating: boolean;
  history: HistoryItem[];
  onSearch: (origin: string, destination: string) => void;
  fuelLiters: number;
  vehicle: Vehicle;
  unitPrice: number;
}) {
  // 入力中の値（「このルートで検索」を押すまで本体には反映しない）
  const [originInput, setOriginInput] = useState(origin);
  const [destinationInput, setDestinationInput] = useState(destination);
  useEffect(() => {
    if (open) {
      setOriginInput(origin);
      setDestinationInput(destination);
    }
  }, [open, origin, destination]);
  if (!open) return null;

  /** 検索して画面を閉じる（どちらかが空なら何もしない） */
  const searchAndClose = (from = originInput, to = destinationInput) => {
    if (from.trim() && to.trim()) {
      onSearch(from.trim(), to.trim());
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-ink"
      role="dialog"
      aria-modal
      aria-label="行き先を選ぶ"
    >
      <div
        className="flex h-[56px] shrink-0 items-center gap-1 px-2 pt-[env(safe-area-inset-top)]"
        style={{ boxSizing: "content-box" }}
      >
        <TapButton
          aria-label="戻る"
          onClick={onClose}
          className="flex h-12 items-center rounded-full pl-1 pr-3 text-[17px] text-accent"
        >
          <ChevronLeft size={28} />
          戻る
        </TapButton>
      </div>
      <div className="flex-1 overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
        <h1 className="px-5 text-[28px] font-bold tracking-tight">行き先</h1>
        <form
          className="m-4 mt-3 rounded-3xl bg-panel p-2 shadow-card"
          onSubmit={(event) => {
            event.preventDefault();
            searchAndClose();
          }}
        >
          <label className="flex h-14 items-center gap-3 border-b border-line px-2">
            <span className="ml-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent ring-4 ring-accent/15" />
            <input
              value={originInput}
              onChange={(event) => setOriginInput(event.target.value)}
              placeholder="出発地"
              aria-label="出発地"
              className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-subtle"
            />
            <TapButton
              onClick={() => onUseCurrentLocation(setOriginInput)}
              className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-accent/10 px-3 text-[13px] font-semibold text-accent"
            >
              <LocateFixed size={15} />
              {isLocating ? "取得中" : "現在地"}
            </TapButton>
          </label>
          <label className="flex h-14 items-center gap-3 px-2">
            <span className="ml-1 h-2.5 w-2.5 shrink-0 rounded-[3px] bg-danger ring-4 ring-danger/15" />
            <input
              autoFocus
              value={destinationInput}
              onChange={(event) => setDestinationInput(event.target.value)}
              placeholder="目的地（例：箱根、河口湖）"
              aria-label="目的地"
              className="min-w-0 flex-1 bg-transparent text-[17px] font-semibold outline-none placeholder:font-normal placeholder:text-subtle"
            />
            <TapButton
              aria-label="出発地と目的地を入れ替え"
              onClick={() => {
                setOriginInput(destinationInput);
                setDestinationInput(originInput);
              }}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-panel2 text-fg2"
            >
              <ArrowUpDown size={17} />
            </TapButton>
          </label>
          <TapButton
            type="submit"
            disabled={!originInput.trim() || !destinationInput.trim()}
            className="mt-1 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[16px] font-bold text-onaccent"
          >
            <Search size={18} />
            このルートで検索
          </TapButton>
        </form>

        {history.length > 0 && (
          <ListSection title="最近の検索" icon={<Clock size={15} />}>
            {history.slice(0, 4).map((item) => (
              <ListRow
                key={item.at}
                onClick={() => searchAndClose(item.origin, item.destination)}
                title={item.destination.replace(/（.*）/, "")}
                subtitle={`${item.origin} から`}
                right={
                  <span className="num text-[15px] font-semibold text-muted">
                    {Math.round(item.distanceKm)}km
                  </span>
                }
              />
            ))}
          </ListSection>
        )}
        <ListSection title="日帰りツーリング定番コース" icon={<Mountain size={15} />}>
          {CLASSIC_COURSES.map((course) => {
            const reach = judgeReach(fuelLiters, course.distanceKm, vehicle);
            const fuelCost = formatYen((course.distanceKm / vehicle.kmPerL) * unitPrice);
            return (
              <ListRow
                key={course.id}
                onClick={() => searchAndClose(course.origin, course.destination)}
                title={course.title}
                subtitle={`${course.tag}・↗${course.elevGain}m・${fuelCost}`}
                right={
                  <span className="flex flex-col items-end gap-1">
                    <span className="num text-[15px] font-semibold">
                      {Math.round(course.distanceKm)}km
                    </span>
                    <span
                      className={`rounded-full px-2 text-[11px] font-semibold leading-5 ${REACH_LABELS[reach].bg} ${REACH_LABELS[reach].color}`}
                    >
                      {REACH_LABELS[reach].label}
                    </span>
                  </span>
                }
              />
            );
          })}
        </ListSection>
      </div>
    </div>
  );
}
