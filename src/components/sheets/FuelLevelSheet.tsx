/**
 * 残量を登録するシート：残量メーターと「走り方（燃費の補正）」の切り替え。
 */
import { DRIVE_MODES, type DriveMode } from "@/data/driveModes";
import type { Vehicle } from "@/types";
import { BottomSheet } from "../ui/BottomSheet";
import { TapButton } from "../ui/TapButton";
import { FuelGauge } from "./FuelGauge";

export function FuelLevelSheet({
  open,
  onClose,
  vehicle,
  effectiveVehicle,
  fuelPercent,
  onChangeFuelPercent,
  driveMode,
  onChangeDriveMode,
}: {
  open: boolean;
  onClose: () => void;
  vehicle: Vehicle;
  effectiveVehicle: Vehicle;
  fuelPercent: number;
  onChangeFuelPercent: (percent: number) => void;
  driveMode: DriveMode;
  onChangeDriveMode: (mode: DriveMode) => void;
}) {
  return (
    <BottomSheet open={open} onClose={onClose} maxHeight="94dvh" zIndex={70}>
      <div className="overflow-y-auto px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <FuelGauge
          vehicle={vehicle}
          effectiveVehicle={effectiveVehicle}
          percent={fuelPercent}
          onChange={onChangeFuelPercent}
        />
        <div className="mt-5 text-[13px] font-semibold text-muted">走り方（燃費の補正）</div>
        <div className="mt-2 grid grid-cols-4 gap-1 rounded-2xl bg-well p-1">
          {(Object.keys(DRIVE_MODES) as DriveMode[]).map((mode) => (
            <TapButton
              key={mode}
              onClick={() => onChangeDriveMode(mode)}
              aria-pressed={driveMode === mode}
              className={`flex h-12 flex-col items-center justify-center rounded-xl leading-tight ${driveMode === mode ? "bg-panel text-fg shadow-card" : "text-muted"}`}
            >
              <span className="text-[13px] font-semibold">{DRIVE_MODES[mode].label}</span>
              <span className="num text-[11px] opacity-70">
                ×{DRIVE_MODES[mode].factor.toFixed(2)}
              </span>
            </TapButton>
          ))}
        </div>
        <TapButton
          haptic={20}
          onClick={onClose}
          className="mt-5 h-14 w-full rounded-2xl bg-accent text-[17px] font-bold text-onaccent"
        >
          この残量で登録する
        </TapButton>
      </div>
    </BottomSheet>
  );
}
