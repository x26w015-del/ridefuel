/**
 * スタンド候補の評価：そこまで届くか、着いた時の残量、満タンにする量と金額、おすすめ順の並べ替え。
 */
import { stationPrice } from "./fuelPlan";
import type { PriceMemo, Station, Vehicle } from "@/types";

/** 1軒のスタンドを評価した結果 */
export interface StationEvaluation {
  station: Station;
  distanceToStationKm: number; // 出発地からスタンドまでの走行距離
  knownPrice: number | null; // 分かっている価格（円/L）。不明なら null
  unitPrice: number; // 計算に使う価格（不明なら参考価格）
  refillLiters: number; // 満タンにするのに入れる量
  refillCostYen: number; // その金額
  arrivalPercent: number; // スタンドに着いた時の残量（%）
  reachable: boolean; // 今の燃料で着けるか
  open: boolean; // 営業中か（不明なら営業中扱い）
  score: number; // おすすめ度（小さいほどおすすめ）
}

/** スタンドを1軒ずつ評価する */
export function evaluateStations(
  stations: Station[],
  vehicle: Vehicle,
  fuelLiters: number,
  priceMemo: PriceMemo,
  fallbackUnitPrice: number,
): StationEvaluation[] {
  return stations.map((station) => {
    // スタンドはルートから少し外れているので、行きの寄り道（往復の半分）も足す
    const distanceToStationKm = Math.max(0, station.kmAlongRoute + station.detourKm / 2);
    const litersOnArrival = fuelLiters - distanceToStationKm / vehicle.kmPerL;
    const knownPrice = stationPrice(station, vehicle.fuel, priceMemo);
    const unitPrice = knownPrice ?? fallbackUnitPrice;
    const refillLiters = Math.max(0, vehicle.tankL - Math.max(0, litersOnArrival));
    const reachable = litersOnArrival > 0;
    const open = station.openNow !== false;
    const arrivalPercent = (litersOnArrival / vehicle.tankL) * 100;
    // おすすめ度＝実質の1Lあたり価格。寄り道で余分に使う燃料代を、入れる量で割って上乗せする。
    // 行けない店・営業時間外は大きく後ろへ、着いた時に8%未満になる店も少し後ろへ回す
    const detourCostYen = (station.detourKm / vehicle.kmPerL) * unitPrice;
    const score =
      unitPrice +
      detourCostYen / Math.max(refillLiters, 1) +
      (reachable && open ? 0 : 1000) +
      (arrivalPercent < 8 ? 50 : 0);
    return {
      station,
      distanceToStationKm,
      knownPrice,
      unitPrice,
      refillLiters,
      refillCostYen: refillLiters * unitPrice,
      arrivalPercent,
      reachable,
      open,
      score,
    };
  });
}

export type StationSort = "best" | "cheap" | "easy";

/** 並べ替え：行けない店は常に最後。そのうえで おすすめ順 / 安い順 / 寄りやすい順 */
export function sortStations(
  evaluations: StationEvaluation[],
  sort: StationSort,
): StationEvaluation[] {
  const unusable = (evaluation: StationEvaluation) =>
    evaluation.reachable && evaluation.open ? 0 : 1;
  return [...evaluations].sort((a, b) => {
    if (unusable(a) !== unusable(b)) return unusable(a) - unusable(b);
    // 価格不明の店は、同じ参考価格の「価格が分かっている店」より少し後ろにする
    if (sort === "cheap")
      return (
        (a.knownPrice ?? a.unitPrice + 0.5) - (b.knownPrice ?? b.unitPrice + 0.5) ||
        a.station.detourKm - b.station.detourKm
      );
    if (sort === "easy")
      return (
        a.station.detourKm - b.station.detourKm || a.distanceToStationKm - b.distanceToStationKm
      );
    return a.score - b.score;
  });
}

/** 「おすすめ」「最安」「寄りやすい」のタグを付ける店の ID（行ける店の中から選ぶ） */
export function pickHighlights(evaluations: StationEvaluation[]) {
  const usable = evaluations.filter((evaluation) => evaluation.reachable && evaluation.open);
  return {
    bestId: [...usable].sort((a, b) => a.score - b.score)[0]?.station.id,
    cheapestId: usable
      .filter((evaluation) => evaluation.knownPrice)
      .sort((a, b) => a.knownPrice! - b.knownPrice!)[0]?.station.id,
    easiestId: [...usable].sort((a, b) => a.station.detourKm - b.station.detourKm)[0]?.station.id,
  };
}
