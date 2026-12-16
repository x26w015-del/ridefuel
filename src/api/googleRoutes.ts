/**
 * Google Routes API：出発地から目的地までの車のルート（距離・時間・道の形）を取得する。
 * 設定画面で Google の API キーを入れたときだけ使う。
 */
import { decodePolyline } from "@/lib/geo";
import { googleApiKey } from "./googleApiKey";
import type { LatLng } from "@/types";

/** 地名（文字列）か座標を、Routes API の地点の形にする */
const toRoutesWaypoint = (place: string | LatLng) =>
  typeof place === "string"
    ? { address: place }
    : { location: { latLng: { latitude: place.lat, longitude: place.lng } } };

/** ルートを取得する */
export async function fetchGoogleRoute(
  origin: string | LatLng,
  destination: string,
): Promise<{ path: LatLng[]; distanceKm: number; durationMin: number }> {
  const response = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": googleApiKey(),
      "X-Goog-FieldMask": "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline", // 必要な項目だけ受け取る
    },
    body: JSON.stringify({
      origin: toRoutesWaypoint(origin),
      destination: toRoutesWaypoint(destination),
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
      polylineQuality: "HIGH_QUALITY",
      languageCode: "ja",
      regionCode: "JP",
      units: "METRIC",
    }),
  });
  if (!response.ok)
    throw new Error(`Routes API ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const route = (await response.json()).routes?.[0];
  if (!route) throw new Error("ルートが見つかりませんでした");
  return {
    path: decodePolyline(route.polyline.encodedPolyline),
    distanceKm: route.distanceMeters / 1000,
    durationMin: parseInt(String(route.duration ?? "0").replace("s", ""), 10) / 60, // "3600s" のような文字列で返ってくる
  };
}
