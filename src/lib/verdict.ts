/**
 * 到着判定：画面中央の大きなカードに出す「給油なしで到着できます」などの文言を決める。
 */
import { planTrip, type TripPlan } from "./fuelPlan";
import type { StationEvaluation } from "./stationRanking";
import type { Route, Vehicle } from "@/types";

export type VerdictTone = "ok" | "warn" | "danger";
export interface Verdict {
  tone: VerdictTone;
  title: string;
  detail: string;
}

/**
 * 判定の文言を作る。
 * vehicle は「走り方」の補正を反映した燃費の車両。
 * selected は選んだスタンドの評価（なければ null）。
 */
export function buildVerdict(params: {
  route: Route;
  plan: TripPlan;
  vehicle: Vehicle;
  fuelLiters: number;
  unitPrice: number;
  selected: StationEvaluation | null;
}): Verdict {
  const { route, plan, vehicle, fuelLiters, unitPrice, selected } = params;

  if (selected) {
    if (!selected.reachable)
      return {
        tone: "danger",
        title: "選んだスタンドまで届きません",
        detail: "もっと手前のスタンドを選んでください",
      };
    // スタンドで満タンにしたあと、目的地までの残り距離（寄り道から本線に戻る分も含む）
    const remainingKm = Math.max(
      0,
      route.distanceKm - selected.station.kmAlongRoute + selected.station.detourKm / 2,
    );
    const planAfterRefuel = planTrip(vehicle, vehicle.tankL, remainingKm, unitPrice);
    return {
      tone: planAfterRefuel.reach === "must" ? "danger" : "ok",
      title: `${selected.station.name}で給油すれば到着できます`,
      detail: `スタンドに残量${Math.max(0, Math.round(selected.arrivalPercent))}%で到着 → 満タン後、目的地で${Math.round(planAfterRefuel.arrivalPercent)}%`,
    };
  }

  const arrivalText = `到着時の予想残量：${Math.round(plan.arrivalPercent)}%／約${Math.round(plan.arrivalLiters * vehicle.kmPerL)}km分`;
  if (plan.reach === "must") {
    const shortageLiters = Math.max(0, route.distanceKm / vehicle.kmPerL - fuelLiters);
    return {
      tone: "danger",
      title: "途中で給油が必要です",
      detail: `目的地まで約${shortageLiters.toFixed(1)}L／${Math.round(shortageLiters * vehicle.kmPerL)}km分不足`,
    };
  }
  if (plan.reach === "tight")
    return { tone: "warn", title: "ギリギリです。給油をおすすめします", detail: arrivalText };
  return { tone: "ok", title: "給油なしで到着できます", detail: arrivalText };
}
