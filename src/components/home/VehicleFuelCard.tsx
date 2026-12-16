/**
 * 「自分の状態」カード：左に選んでいる車両、右に残量ゲージと走れる距離。
 * 押すとそれぞれ変更画面が開く。
 */
import { ChevronDown } from "lucide-react";
import { FUEL_LABEL, type Vehicle } from "@/types";
import { FuelRing } from "../ui/FuelRing";
import { VehicleIcon } from "../ui/VehicleIcon";

/** 走れる距離の文字色（残量が少ないほど注意の色にする） */
const rangeTextColor = (fuelPercent: number) =>
  fuelPercent <= 10 ? "text-danger-ink" : fuelPercent <= 20 ? "text-amber-ink" : "text-go-ink";

export function VehicleFuelCard({
  vehicle,
  effectiveVehicle,
  fuelPercent,
  fuelLiters,
  onChangeVehicle,
  onChangeFuel,
}: {
  vehicle: Vehicle;
  effectiveVehicle: Vehicle;
  fuelPercent: number;
  fuelLiters: number;
  onChangeVehicle: () => void;
  onChangeFuel: () => void;
}) {
  return (
    <section
      aria-label="車両と残量"
      className="mt-2 flex items-stretch overflow-hidden rounded-3xl bg-panel shadow-card"
    >
      <button
        onClick={onChangeVehicle}
        aria-label={`車両：${vehicle.name}（変更）`}
        className="flex min-h-[88px] min-w-0 flex-1 items-center gap-3 px-4 text-left active:bg-panel2"
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent">
          <VehicleIcon kind={vehicle.kind} className="h-6 w-9" />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[11px] font-medium text-muted">
            {vehicle.maker ?? "マイ車両"}・{FUEL_LABEL[vehicle.fuel]}
          </span>
          <span className="flex items-center gap-0.5">
            <span className="truncate text-[17px] font-bold">{vehicle.model ?? vehicle.name}</span>
            <ChevronDown size={16} className="shrink-0 text-subtle" />
          </span>
          <span className="mt-0.5 block truncate text-[12px] text-muted">
            <b className="num text-[14px] font-semibold text-fg2">
              {effectiveVehicle.kmPerL.toFixed(1)}
            </b>{" "}
            km/L
          </span>
        </span>
      </button>
      <div className="my-4 w-px bg-line" />
      <button
        onClick={onChangeFuel}
        aria-label={`残量 ${fuelPercent}%（登録・変更）`}
        className="flex shrink-0 items-center gap-2.5 pl-3 pr-4 text-left active:bg-panel2"
      >
        <FuelRing pct={fuelPercent} size={58} stroke={7}>
          <span className="num text-[17px] font-bold">
            {fuelPercent}
            <span className="text-[10px] font-semibold text-muted">%</span>
          </span>
        </FuelRing>
        <span className="leading-tight">
          <span className="block text-[11px] font-medium text-muted">残量</span>
          <span className={`num block text-[20px] font-bold ${rangeTextColor(fuelPercent)}`}>
            {Math.round(fuelLiters * effectiveVehicle.kmPerL)}
            <span className="text-[12px] font-semibold text-muted">km</span>
          </span>
          <span className="block text-[11px] text-muted">走れる目安</span>
        </span>
      </button>
    </section>
  );
}
