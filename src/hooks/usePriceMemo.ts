/**
 * 価格メモ：スタンドごとに自分で入力した価格（円/L）。localStorage の rf.memo に保存する。
 */
import { priceMemoKey } from "@/lib/fuelPlan";
import type { FuelType, PriceMemo } from "@/types";
import { useStoredState } from "./useStoredState";

export function usePriceMemo() {
  const [priceMemo, setPriceMemo] = useStoredState<PriceMemo>("rf.memo", {});

  /** 価格を保存する */
  const savePrice = (stationId: string, fuel: FuelType, price: number) =>
    setPriceMemo({ ...priceMemo, [priceMemoKey(stationId, fuel)]: price });

  /** 価格メモを消す */
  const deletePrice = (stationId: string, fuel: FuelType) => {
    const next = { ...priceMemo };
    delete next[priceMemoKey(stationId, fuel)];
    setPriceMemo(next);
  };

  /** その店の価格メモがあるか */
  const hasPrice = (stationId: string, fuel: FuelType) =>
    !!priceMemo[priceMemoKey(stationId, fuel)];

  return { priceMemo, savePrice, deletePrice, hasPrice, clearAllPrices: () => setPriceMemo({}) };
}
