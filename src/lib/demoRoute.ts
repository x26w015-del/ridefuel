/**
 * 通信できないとき用の「デモルート」を作る。
 * 定番コースならそのデータを、主要地名どうしなら直線を少し曲げた概略ルートを使う。
 */
import ROUTE_SHAPES from "@/data/routePaths.json";
import { DEMO_ROUTES, type DemoRouteDefinition } from "@/data/demoRoutes";
import {
  cumulativeDistances,
  decodePolyline,
  distanceBetweenKm,
  hashString,
  seededRandom,
  smoothPath,
} from "./geo";
import { findMajorPlaceIn } from "./majorPlaces";
import type { LatLng, Route } from "@/types";

/** 定番コースのデータからルートを作る */
function routeFromDefinition(definition: DemoRouteDefinition): Route {
  // 道路に沿わせた形のデータがあればそれを使い、なければ経由点を結ぶ
  const roadShape = (ROUTE_SHAPES as unknown as Record<string, { path: string }>)[definition.id];
  const rawPath = roadShape
    ? decodePolyline(roadShape.path)
    : definition.wps.map(([lat, lng]) => ({ lat, lng }));
  const path = smoothPath(rawPath, 0.3);
  return {
    origin: definition.origin,
    destination: definition.destination,
    distanceKm: definition.distanceKm,
    durationMin: definition.durationMin,
    path,
    cumulativeKm: cumulativeDistances(path, definition.distanceKm),
    source: "demo",
  };
}

/** 主要地名どうしの概略ルートを作る（直線を少し曲げただけの形） */
function approximateRoute(
  originName: string,
  origin: LatLng,
  destinationName: string,
  destination: LatLng,
): Route {
  const random = seededRandom(hashString(originName + destinationName)); // 同じ区間なら毎回同じ形
  const segments = 9;
  const rawPath: LatLng[] = [];
  const dLng = destination.lng - origin.lng,
    dLat = destination.lat - origin.lat;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    // 両端以外を進行方向と直角にずらして、道路らしいゆるいカーブにする
    const sideShift =
      i === 0 || i === segments ? 0 : Math.sin(t * Math.PI) * 0.08 + (random() - 0.5) * 0.04;
    rawPath.push({
      lat: origin.lat + dLat * t + dLng * sideShift,
      lng: origin.lng + dLng * t - dLat * sideShift,
    });
  }
  const path = smoothPath(rawPath, 0.35);
  // 道路距離は直線距離の約1.28倍、平均時速52kmとして見積もる
  const distanceKm = Math.round(distanceBetweenKm(origin, destination) * 1.28 * 10) / 10;
  return {
    origin: originName,
    destination: destinationName,
    distanceKm,
    durationMin: (distanceKm / 52) * 60,
    path,
    cumulativeKm: cumulativeDistances(path, distanceKm),
    source: "demo",
  };
}

/** デモルートを作る。どの地名にも当てはまらなければ最初の定番コースを使い、その旨の注記を返す */
export function buildDemoRoute(
  origin: string,
  destination: string,
): { route: Route; note?: string } {
  const definition = DEMO_ROUTES.find(
    (route) =>
      route.originKeys.some((key) => origin.includes(key)) &&
      route.destKeys.some((key) => destination.includes(key)),
  );
  if (definition) return { route: routeFromDefinition(definition) };
  const from = findMajorPlaceIn(origin),
    to = findMajorPlaceIn(destination);
  if (from && to && from.name !== to.name)
    return { route: approximateRoute(from.name, from.position, to.name, to.position) };
  return {
    route: routeFromDefinition(DEMO_ROUTES[0]),
    note: "モックモードでは主要地名（東京・箱根・河口湖・名古屋・伊勢・大阪・白浜 など）のみ対応のため、サンプルルートを表示しています",
  };
}
