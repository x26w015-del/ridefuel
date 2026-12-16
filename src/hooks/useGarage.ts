/**
 * 自分の車両と燃料の残量。選んでいる車両・自作の車両・残量（%）を localStorage に保存する。
 */
import { useMemo } from "react";
import { PRESET_VEHICLES } from "@/data/vehicles";
import type { Vehicle } from "@/types";
import { useStoredState } from "./useStoredState";

/** fuelFactor は「走り方」の燃費補正の係数（峠道 0.85 など） */
export function useGarage(fuelFactor: number) {
  const [customVehicles, setCustomVehicles] = useStoredState<Vehicle[]>("rf.vehicles", []);
  const [selectedVehicleId, setSelectedVehicleId] = useStoredState(
    "rf.vehicleId",
    PRESET_VEHICLES[0].id,
  );
  // 保存キー名は以前の「startPct（出発時の残量%）」のまま
  const [fuelPercent, setFuelPercent, fuelPercentStatus] = useStoredState("rf.startPct", 30);

  const vehicles = useMemo(() => [...PRESET_VEHICLES, ...customVehicles], [customVehicles]);
  const vehicle = vehicles.find((candidate) => candidate.id === selectedVehicleId) ?? vehicles[0];
  /** 燃費を走り方で補正した車両（計算にはこちらを使う） */
  const effectiveVehicle = useMemo(
    () => ({ ...vehicle, kmPerL: vehicle.kmPerL * fuelFactor }),
    [vehicle, fuelFactor],
  );
  const fuelLiters = (vehicle.tankL * fuelPercent) / 100;

  /** 自作の車両を追加・上書きして選ぶ */
  const saveCustomVehicle = (saved: Vehicle) => {
    setCustomVehicles((list) =>
      list.some((item) => item.id === saved.id)
        ? list.map((item) => (item.id === saved.id ? saved : item))
        : [...list, saved],
    );
    setSelectedVehicleId(saved.id);
  };

  /** 自作の車両を削除する（選んでいた車両なら最初のプリセットに戻す） */
  const deleteCustomVehicle = (id: string) => {
    setCustomVehicles((list) => list.filter((item) => item.id !== id));
    if (selectedVehicleId === id) setSelectedVehicleId(PRESET_VEHICLES[0].id);
  };

  return {
    vehicles,
    vehicle,
    effectiveVehicle,
    fuelPercent,
    fuelLiters,
    setFuelPercent,
    selectVehicle: setSelectedVehicleId,
    saveCustomVehicle,
    deleteCustomVehicle,
    /** 残量を一度も登録していない（初回起動） */
    isFirstVisit: fuelPercentStatus.loaded && !fuelPercentStatus.hadSavedValue,
  };
}
