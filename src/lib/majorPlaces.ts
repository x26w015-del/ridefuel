/**
 * 主要地名（東京・箱根など）の座標を使った補助処理。
 */
import { MAJOR_PLACES } from "@/data/demoRoutes";
import { distanceBetweenKm } from "./geo";
import type { LatLng } from "@/types";

const toLatLng = (name: string): LatLng => ({
  lat: MAJOR_PLACES[name][0],
  lng: MAJOR_PLACES[name][1],
});

/** 文章の中に含まれる主要地名を探す（「箱根・芦ノ湖」→ 箱根） */
export function findMajorPlaceIn(text: string): { name: string; position: LatLng } | null {
  const name = Object.keys(MAJOR_PLACES).find((place) => text.includes(place));
  return name ? { name, position: toLatLng(name) } : null;
}

/** 現在地に一番近い主要地名（「現在地（新宿付近）」の表示に使う） */
export function nearestMajorPlace(position: LatLng): string {
  return Object.keys(MAJOR_PLACES).sort(
    (a, b) => distanceBetweenKm(position, toLatLng(a)) - distanceBetweenKm(position, toLatLng(b)),
  )[0];
}
