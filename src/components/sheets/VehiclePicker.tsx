/**
 * 車両を選ぶ画面（全画面）：検索欄、分類タブ、車両一覧、「リストにない車種を自分で登録する」。
 */
import { useMemo, useState } from "react";
import { ChevronLeft, CircleCheck, Pencil, Plus, Search, X } from "lucide-react";
import { judgeReach, REACH_LABELS } from "@/lib/fuelPlan";
import { searchVehicles } from "@/lib/vehicleSearch";
import { FUEL_LABEL, type Route, type Vehicle } from "@/types";
import { TapButton } from "../ui/TapButton";
import { VehicleIcon } from "../ui/VehicleIcon";
import { CustomVehicleForm } from "./CustomVehicleForm";

type VehicleTab = "all" | "bike" | "compact" | "large" | "mine";
const TABS: [VehicleTab, string][] = [
  ["all", "すべて"],
  ["bike", "バイク"],
  ["compact", "軽・コンパクト"],
  ["large", "SUV・ミニバン・セダン"],
  ["mine", "マイ車両"],
];

/** タブに含まれる車両か（マイ車両＝自分で登録した車両） */
const isInTab = (vehicle: Vehicle, tab: VehicleTab) =>
  tab === "all" || (tab === "mine" ? !vehicle.preset : vehicle.preset && vehicle.cat === tab);

/** 燃料の種類の文字色 */
const fuelTextColor = (vehicle: Vehicle) =>
  vehicle.fuel === "diesel"
    ? "text-go-ink"
    : vehicle.fuel === "premium"
      ? "text-amber-ink"
      : "text-fg2";

/**
 * fuelPercent と fuelFactor は、各車両の「今のルートを走りきれるか」のバッジを出すために使う
 * （残量%はそのまま、燃費は走り方で補正して判定する）
 */
export function VehiclePicker({
  open,
  onClose,
  vehicles,
  selectedId,
  onSelect,
  onSave,
  onDelete,
  fuelPercent,
  fuelFactor,
  route,
}: {
  open: boolean;
  onClose: () => void;
  vehicles: Vehicle[];
  selectedId: string;
  onSelect: (id: string) => void;
  onSave: (vehicle: Vehicle) => void;
  onDelete: (id: string) => void;
  fuelPercent: number;
  fuelFactor: number;
  route: Route | null;
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<VehicleTab>("all");
  // 自作車両の登録・編集フォーム（editing が null なら新規登録）
  const [form, setForm] = useState<null | { editing: Vehicle | null; defaultName?: string }>(null);
  const filtered = useMemo(
    () =>
      searchVehicles(
        vehicles.filter((vehicle) => isInTab(vehicle, tab)),
        query,
      ),
    [vehicles, tab, query],
  );
  if (!open) return null;

  if (form) {
    return (
      <CustomVehicleForm
        initial={form.editing}
        defaultName={form.defaultName}
        onBack={() => setForm(null)}
        onSave={(vehicle) => {
          onSave(vehicle);
          setForm(null);
          setTab("mine");
          setQuery("");
          onClose();
        }}
        onDelete={(id) => {
          onDelete(id);
          setForm(null);
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-ink"
      role="dialog"
      aria-modal
      aria-label="車両を選ぶ"
    >
      <div className="shrink-0 bg-ink/85 px-2 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="flex h-[56px] items-center gap-1">
          <TapButton
            aria-label="戻る"
            onClick={onClose}
            className="flex h-12 items-center rounded-full pl-1 pr-3 text-[17px] text-accent"
          >
            <ChevronLeft size={28} />
            戻る
          </TapButton>
          <span className="ml-auto pr-2 text-[13px] text-muted">{vehicles.length}台</span>
        </div>
        <h1 className="px-3 pb-2 text-[28px] font-bold tracking-tight">車両を選ぶ</h1>
        <label className="mx-2 flex h-11 items-center gap-2 rounded-xl bg-well px-3 focus-within:ring-2 focus-within:ring-accent/40">
          <Search size={18} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="車種名・メーカーで検索（例: レブル250, ハイラックス, プリウス, N-BOX）"
            aria-label="車種名・メーカーで検索"
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[13px] placeholder:text-subtle"
          />
          {query && (
            <TapButton
              aria-label="検索をクリア"
              onClick={() => setQuery("")}
              className="grid h-10 w-10 place-items-center text-muted"
            >
              <X size={17} />
            </TapButton>
          )}
        </label>
        <div className="scroll-x -mx-2 flex gap-1.5 px-4 py-2.5" role="tablist">
          {TABS.map(([key, label]) => (
            <TapButton
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex h-10 shrink-0 items-center gap-1 rounded-full px-4 text-[14px] font-semibold ${tab === key ? "bg-accent text-onaccent" : "bg-panel text-fg2 shadow-card"}`}
            >
              {label}
              <span className="num text-[12px] opacity-70">
                {vehicles.filter((vehicle) => isInTab(vehicle, key)).length}
              </span>
            </TapButton>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        {route && filtered.length > 0 && (
          <p className="px-1 pb-1.5 text-[11px] text-muted">
            右のバッジ：残量{fuelPercent}%で「{route.destination.replace(/（.*）/, "")}
            」まで行けるか
          </p>
        )}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-panel px-5 py-8 text-center shadow-card">
            <div className="text-[16px] font-bold">
              {query ? `「${query}」に一致する車種がありません` : "マイ車両はまだありません"}
            </div>
            <p className="mt-1 text-[13px] text-muted">
              燃費とタンク容量を入力すれば、どんな車種でも使えます。
            </p>
          </div>
        ) : (
          <ul className="overflow-hidden rounded-2xl bg-panel shadow-card">
            {filtered.map((vehicle) => {
              const isSelected = vehicle.id === selectedId;
              const reach = route
                ? judgeReach((vehicle.tankL * fuelPercent) / 100, route.distanceKm, {
                    ...vehicle,
                    kmPerL: vehicle.kmPerL * fuelFactor,
                  })
                : null;
              return (
                <li
                  key={vehicle.id}
                  className="flex items-center border-b border-line last:border-0"
                >
                  <button
                    onClick={() => {
                      onSelect(vehicle.id);
                      onClose();
                    }}
                    aria-pressed={isSelected}
                    className={`flex min-h-[64px] min-w-0 flex-1 items-center gap-3 px-4 text-left active:bg-panel2 ${isSelected ? "bg-accent/[.06]" : ""}`}
                  >
                    {isSelected ? (
                      <CircleCheck size={22} className="shrink-0 text-accent" />
                    ) : (
                      <VehicleIcon
                        kind={vehicle.kind}
                        className="h-5 w-[22px] shrink-0 text-subtle"
                      />
                    )}
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-[16px] font-semibold">
                        {vehicle.model ?? vehicle.name}
                        <span className="ml-1.5 text-[12px] font-normal text-muted">
                          {vehicle.maker ?? "マイ車両"}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted">
                        <b className={`font-semibold ${fuelTextColor(vehicle)}`}>
                          {FUEL_LABEL[vehicle.fuel]}
                        </b>
                        ・{vehicle.tankL}L・実燃費{vehicle.kmPerL}km/L・満タン
                        {Math.round(vehicle.tankL * vehicle.kmPerL * fuelFactor)}km
                      </span>
                    </span>
                    {reach && (
                      <span
                        className={`shrink-0 rounded-full px-2 text-[11px] font-semibold leading-6 ${REACH_LABELS[reach].bg} ${REACH_LABELS[reach].color}`}
                      >
                        {REACH_LABELS[reach].label}
                      </span>
                    )}
                  </button>
                  {!vehicle.preset && (
                    <TapButton
                      aria-label={`${vehicle.name}を編集`}
                      onClick={() => setForm({ editing: vehicle })}
                      className="grid h-[64px] w-12 place-items-center text-accent"
                    >
                      <Pencil size={17} />
                    </TapButton>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <TapButton
          onClick={() => setForm({ editing: null, defaultName: query })}
          className="mt-3 flex h-14 w-full items-center justify-center gap-1.5 rounded-2xl bg-panel text-[15px] font-semibold text-accent shadow-card"
        >
          <Plus size={19} />
          リストにない車種を自分で登録する
        </TapButton>
        <p className="px-1 pt-3 text-[11px] leading-relaxed text-subtle">
          燃費は実燃費の目安（モード燃費からの概算）です。年式・グレードで異なるため、気になる場合は自分の車両として登録してください。
        </p>
      </div>
    </div>
  );
}
