/**
 * ガソリンスタンド検索の流れ。Google（APIキーがあるとき）→ OpenStreetMap の順に試し、
 * 見つかった店に「ルートのどこにあるか」「寄り道は何kmか」を付けて返す。
 */
import { hasGoogleApiKey } from "@/api/googleApiKey";
import { searchGasStationsAlongRoute, searchGasStationsNear } from "@/api/googlePlaces";
import { findFuelStationsAlongLine, findFuelStationsAround } from "@/api/overpass";
import { distanceBetweenKm, encodePolyline, projectOntoRoute, thinOutPath } from "./geo";
import type { LatLng, Route, Station, StationInfo, StationSource } from "@/types";

export interface StationSearchResult {
  stations: Station[];
  source: StationSource;
}

/** 取得元の表示名 */
export const SOURCE_LABEL: Record<StationSource, string> = {
  google: "Google Places",
  osm: "OpenStreetMap",
};

/** 道路は直線より曲がっているので、直線距離をこの倍率で道路距離の目安にする */
const ROAD_DISTANCE_FACTOR = 1.3;

/** スタンドに「ルート上の位置」と「寄り道距離（往復）」を付ける */
function placeOnRoute(info: StationInfo, route: Route): Station {
  const projection = projectOntoRoute(route.path, route.cumulativeKm, info.location);
  const detourKm = Math.round(projection.distanceFromRouteKm * 2 * ROAD_DISTANCE_FACTOR * 10) / 10;
  return { ...info, kmAlongRoute: projection.kmAlongRoute, detourKm };
}

/**
 * 現在地周辺の店：ルートがあればルート上の位置を、なければ現在地からの距離を「先」の距離として使う
 */
function placeNear(info: StationInfo, position: LatLng, route: Route | null): Station {
  if (route) return placeOnRoute(info, route);
  return {
    ...info,
    kmAlongRoute: distanceBetweenKm(position, info.location) * ROAD_DISTANCE_FACTOR,
    detourKm: 0,
  };
}

/** ルート沿いのスタンドを探す */
export async function findStationsAlongRoute(
  route: Route,
  signal?: AbortSignal,
): Promise<StationSearchResult> {
  if (hasGoogleApiKey()) {
    try {
      const infos = await searchGasStationsAlongRoute(
        encodePolyline(thinOutPath(route.path, 0.3, 2000)),
        signal,
      );
      return { stations: infos.map((info) => placeOnRoute(info, route)), source: "google" };
    } catch (error) {
      if (signal?.aborted) throw error; // Google が失敗したら OSM で再試行
    }
  }
  // Overpass に送る点を減らすため、2kmごと・最大120点に間引く
  const infos = await findFuelStationsAlongLine(thinOutPath(route.path, 2, 120), signal);
  return { stations: infos.map((info) => placeOnRoute(info, route)), source: "osm" };
}

/** 現在地の周辺（radiusKm 以内）のスタンドを探す */
export async function findStationsNear(
  position: LatLng,
  route: Route | null,
  signal?: AbortSignal,
  radiusKm = 5,
): Promise<StationSearchResult> {
  if (hasGoogleApiKey()) {
    try {
      const infos = await searchGasStationsNear(position, radiusKm, signal);
      return { stations: infos.map((info) => placeNear(info, position, route)), source: "google" };
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }
  const infos = await findFuelStationsAround(position, radiusKm, signal);
  return { stations: infos.map((info) => placeNear(info, position, route)), source: "osm" };
}
