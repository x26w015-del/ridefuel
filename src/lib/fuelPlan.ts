/**
 * 燃料の計算：目的地まで届くかの判定、到着時の残量、燃料代、スタンドの価格の決め方。
 */
import { REFERENCE_PRICE } from "@/data/referencePrices";
import type { FuelType, PriceMemo, Reach, StationInfo, Vehicle } from "@/types";

/** 残量がタンクのこの割合（%）を切ったら「危ない」とみなす */
export const LOW_FUEL_PERCENT = 20;
/** 残りの航続距離がこの距離（km）を切ったら「危ない」とみなす */
export const LOW_FUEL_RANGE_KM = 50;
/** 到着時にこれ以上（km）走れる余裕がなければ「ギリギリ」とみなす */
const SAFETY_MARGIN_KM = 30;

/** 「危ない」と判断する残量（L）。タンクの20% と 航続50km分 のうち、多い方 */
export const reserveLiters = (vehicle: Vehicle) =>
  Math.max(vehicle.tankL * (LOW_FUEL_PERCENT / 100), LOW_FUEL_RANGE_KM / vehicle.kmPerL);

/** 今の燃料で distanceKm 先まで行けるかを判定する */
export function judgeReach(fuelLiters: number, distanceKm: number, vehicle: Vehicle): Reach {
  const rangeKm = fuelLiters * vehicle.kmPerL;
  if (rangeKm < distanceKm) return "must";
  const leftoverKm = rangeKm - distanceKm;
  const arrivalLiters = fuelLiters - distanceKm / vehicle.kmPerL;
  // 着いた時点で「危ない」残量を割っている、または余裕が30km未満ならギリギリ
  if (leftoverKm < SAFETY_MARGIN_KM || arrivalLiters < reserveLiters(vehicle)) return "tight";
  return "ok";
}

/** 判定ごとの表示名と色（Tailwind のクラス名） */
export const REACH_LABELS: Record<
  Reach,
  { label: string; sub: string; color: string; bg: string }
> = {
  ok: { label: "余裕あり", sub: "給油なしで到着OK", color: "text-go-ink", bg: "bg-go/12" },
  tight: { label: "ギリギリ", sub: "早めの給油推奨", color: "text-amber-ink", bg: "bg-amber/15" },
  must: {
    label: "給油必須",
    sub: "目的地まで届きません",
    color: "text-danger-ink",
    bg: "bg-danger/12",
  },
};

/** 価格メモのキー（localStorage に保存する形。変えないこと） */
export const priceMemoKey = (stationId: string, fuel: FuelType) => `${stationId}:${fuel}`;

/**
 * スタンドの価格（円/L）。自分で入力した価格メモがあればそれを優先し、なければ取得した価格、
 * それもなければ null
 */
export function stationPrice(
  station: StationInfo,
  fuel: FuelType,
  priceMemo: PriceMemo,
): number | null {
  const memoPrice = priceMemo[priceMemoKey(station.id, fuel)];
  if (memoPrice) return memoPrice;
  return station.prices[fuel] ?? null;
}

/** 価格が分かっているスタンドの平均価格。1軒も分からなければ全国平均の参考価格 */
export function averageUnitPrice(
  stations: StationInfo[],
  fuel: FuelType,
  priceMemo: PriceMemo,
): number {
  const knownPrices = stations
    .map((station) => stationPrice(station, fuel, priceMemo))
    .filter((price): price is number => !!price);
  if (!knownPrices.length) return REFERENCE_PRICE[fuel];
  return Math.round(knownPrices.reduce((sum, price) => sum + price, 0) / knownPrices.length);
}

/** 出発前の試算：使う燃料、燃料代、到着時の残量、届くかの判定 */
export function planTrip(
  vehicle: Vehicle,
  fuelLiters: number,
  distanceKm: number,
  unitPrice: number,
) {
  const consumedLiters = distanceKm / vehicle.kmPerL;
  const arrivalLiters = fuelLiters - consumedLiters;
  return {
    consumedLiters,
    costYen: consumedLiters * unitPrice,
    arrivalLiters: Math.max(0, arrivalLiters),
    arrivalPercent: Math.max(0, (arrivalLiters / vehicle.tankL) * 100),
    reach: judgeReach(fuelLiters, distanceKm, vehicle),
  };
}

export type TripPlan = ReturnType<typeof planTrip>;
