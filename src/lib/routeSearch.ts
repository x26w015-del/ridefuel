/**
 * ルート検索の流れ。使える方法を順に試す：
 *  1. Google Routes API（設定画面で API キーを入れたとき）
 *  2. OpenStreetMap：Nominatim（地名 → 座標）＋ OSRM（道路に沿ったルート）※キー不要
 *  3. 通信できないときだけ：内蔵のデモルート（主要地名のみ・概略）
 */
import { hasGoogleApiKey } from "@/api/googleApiKey";
import { fetchGoogleRoute } from "@/api/googleRoutes";
import { searchPlace } from "@/api/nominatim";
import { fetchDrivingRoute } from "@/api/osrm";
import { buildDemoRoute } from "./demoRoute";
import { isCurrentLocation } from "./format";
import { cumulativeDistances } from "./geo";
import { findMajorPlaceIn } from "./majorPlaces";
import type { LatLng, Route } from "@/types";

export interface RouteQuery {
  origin: string; // 出発地の名前（「現在地」を含むなら currentPosition を使う）
  destination: string;
  currentPosition?: LatLng;
}

/**
 * 検索しやすい言い方を順に作る：「箱根・芦ノ湖（元箱根港）」→ そのまま →「箱根 芦ノ湖」→
 * 「元箱根港」→「芦ノ湖」
 */
function placeNameVariants(place: string): string[] {
  const inParentheses = place.match(/[（(](.+?)[)）]/)?.[1];
  const withoutParentheses = place
    .replace(/[（(].*?[)）]/g, " ")
    .replace(/[・･、,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const lastWord = withoutParentheses.split(" ").pop();
  return [
    ...new Set(
      [place, withoutParentheses, inParentheses, lastWord].filter(
        (text): text is string => !!text && text.length > 1,
      ),
    ),
  ];
}

/**
 * 地名を座標にする。Nominatim で見つからなければ、文中の主要地名（東京・箱根など）の座標で代用する
 */
async function locatePlace(place: string): Promise<LatLng | null> {
  for (const variant of placeNameVariants(place)) {
    const found = await searchPlace(variant);
    if (found) return found.position;
  }
  return findMajorPlaceIn(place)?.position ?? null;
}

/** ルートを検索する。デモルートを使ったときは、その説明を note に入れて返す */
export async function searchRoute(query: RouteQuery): Promise<{ route: Route; note?: string }> {
  const useCurrentPosition = query.currentPosition && isCurrentLocation(query.origin);

  // 1. Google
  if (hasGoogleApiKey()) {
    try {
      const google = await fetchGoogleRoute(
        useCurrentPosition ? query.currentPosition! : query.origin,
        query.destination,
      );
      return {
        route: {
          origin: query.origin,
          destination: query.destination,
          ...google,
          cumulativeKm: cumulativeDistances(google.path, google.distanceKm),
          source: "google",
        },
      };
    } catch {
      /* 失敗したらキー不要の方法で再試行 */
    }
  }

  // 2. OpenStreetMap
  try {
    const [from, to] = await Promise.all([
      useCurrentPosition ? Promise.resolve(query.currentPosition!) : locatePlace(query.origin),
      locatePlace(query.destination),
    ]);
    if (!from) throw new Error(`「${query.origin}」の場所が見つかりません`);
    if (!to) throw new Error(`「${query.destination}」の場所が見つかりません`);
    const osm = await fetchDrivingRoute([from, to]);
    return {
      route: {
        origin: query.origin,
        destination: query.destination,
        ...osm,
        cumulativeKm: cumulativeDistances(osm.path, osm.distanceKm),
        source: "osm",
      },
    };
  } catch (error) {
    // 場所が見つからないのは入力の問題なので、そのまま画面に伝える
    if (/見つかりません/.test((error as Error).message)) throw error;
    // 3. 通信できない：デモルート
    const demo = buildDemoRoute(query.origin, query.destination);
    return {
      route: demo.route,
      note: `インターネットに接続できないため、内蔵の概略ルートで計算しています${demo.note ? "（主要地名のみ対応）" : ""}。Claudeアプリ内のプレビューは外部と通信できないので、Webに公開したページで開くと実際のルートになります。`,
    };
  }
}
