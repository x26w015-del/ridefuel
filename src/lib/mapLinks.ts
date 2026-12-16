/**
 * 外部の地図アプリで「出発地 → 給油スタンド → 目的地」を開く URL を作る。
 *
 * - Google Maps URLs（公式）: https://www.google.com/maps/dir/?api=1&origin=&waypoints=&destination=&travelmode=driving
 *   ・origin を省略すると、端末の現在地が出発地になる
 *   ・place ID が分かる（Google から取ったスタンド）なら waypoint_place_ids も付ける
 * - Appleマップ（iOS 18.4 / macOS 15.4 以降の新形式）: https://maps.apple.com/directions?source=&destination=&waypoint=&mode=driving
 *   それより前の iOS は経由地を渡せないため、古い形式でまずスタンドまでの経路を開く
 */
import { supportsAppleMapsWaypoints } from "./device";
import { isCurrentLocation } from "./format";
import type { LatLng, Station } from "@/types";

export interface MapTrip {
  origin: string; // 出発地の名前（「現在地」を含むなら端末の現在地として扱う）
  destination: string;
  stop: Station | null; // 経由する給油スタンド
}

/** 座標を「35.441000,139.387000」の形にする */
const toCoordinateText = (position: LatLng) =>
  `${position.lat.toFixed(6)},${position.lng.toFixed(6)}`;

/** 「箱根・芦ノ湖（元箱根港）」→「箱根 芦ノ湖 元箱根港」（地図アプリで検索しやすい表記にする） */
const toSearchText = (place: string) =>
  place
    .replace(/（(.+?)）/, " $1")
    .replace(/・/g, " ")
    .trim();

/** Googleマップのルート URL */
export function googleMapsUrl(trip: MapTrip): string {
  const params = new URLSearchParams({ api: "1", travelmode: "driving", dir_action: "navigate" });
  if (!isCurrentLocation(trip.origin)) params.set("origin", toSearchText(trip.origin));
  params.set("destination", toSearchText(trip.destination));
  if (trip.stop) {
    params.set("waypoints", toCoordinateText(trip.stop.location));
    if (trip.stop.source === "google") params.set("waypoint_place_ids", trip.stop.id);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** Appleマップのルート URL。includesStop は経由地まで渡せたかどうか */
export function appleMapsUrl(trip: MapTrip): { url: string; includesStop: boolean } {
  if (supportsAppleMapsWaypoints()) {
    const params = new URLSearchParams({ mode: "driving" });
    if (!isCurrentLocation(trip.origin)) params.set("source", toSearchText(trip.origin));
    params.set("destination", toSearchText(trip.destination));
    if (trip.stop) params.append("waypoint", toCoordinateText(trip.stop.location));
    return {
      url: `https://maps.apple.com/directions?${params.toString()}`,
      includesStop: !!trip.stop,
    };
  }
  // 古い形式は経由地なし：スタンドを選んでいればまずスタンドへ
  const params = new URLSearchParams({
    dirflg: "d",
    daddr: trip.stop ? toCoordinateText(trip.stop.location) : toSearchText(trip.destination),
  });
  if (!isCurrentLocation(trip.origin)) params.set("saddr", toSearchText(trip.origin));
  return { url: `https://maps.apple.com/?${params.toString()}`, includesStop: false };
}
