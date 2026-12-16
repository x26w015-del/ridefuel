/**
 * OSRM（OpenStreetMap の道路データを使ったルート検索。公開デモサーバー）：車のルートを取得する。
 * APIキー不要。
 */
import { decodePolyline } from "@/lib/geo";
import { fetchJson } from "./http";
import type { LatLng } from "@/types";

/** points（出発地 → … → 目的地）を順に通る車のルートを取得する */
export async function fetchDrivingRoute(
  points: LatLng[],
): Promise<{ path: LatLng[]; distanceKm: number; durationMin: number }> {
  // OSRM は「経度,緯度」の順で指定する
  const coordinates = points
    .map((point) => `${point.lng.toFixed(6)},${point.lat.toFixed(6)}`)
    .join(";");
  const result = await fetchJson(
    `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=polyline&steps=false`,
  );
  const route = result?.routes?.[0];
  if (!route) throw new Error("ルートが見つかりません");
  return {
    path: decodePolyline(route.geometry),
    distanceKm: route.distance / 1000,
    durationMin: route.duration / 60,
  };
}
