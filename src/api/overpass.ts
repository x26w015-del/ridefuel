/**
 * Overpass API（OpenStreetMap のデータ検索）：ガソリンスタンド（amenity=fuel）を探す。APIキー不要。
 * 公開サーバーは混雑や停止があるので、OSM Wiki に載っているサーバーを順に試す。
 */
import { detectBrand } from "@/lib/brands";
import type { LatLng, StationInfo } from "@/types";

/** 試す順番の公開サーバー */
const OVERPASS_SERVERS = [
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
];

/** Overpass が返す1件（点 node / 建物などの面 way。面は center に中心の座標が入る） */
type OsmElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

/** OSM のタグから住所を組み立てる */
function addressFromTags(tags: Record<string, string>) {
  if (tags["addr:full"]) return tags["addr:full"];
  const parts = [
    tags["addr:province"],
    tags["addr:city"],
    tags["addr:suburb"],
    tags["addr:quarter"],
    tags["addr:neighbourhood"],
    tags["addr:block_number"] ?? tags["addr:street"],
    tags["addr:housenumber"],
  ];
  return parts.filter(Boolean).join("") || undefined;
}

/** OSM の営業時間（"Mo-Fr 07:00-21:00" など）を日本語にする */
function openingHoursText(openingHours?: string) {
  if (!openingHours) return "営業時間不明";
  if (/^24\/7$/.test(openingHours.trim())) return "24時間営業";
  return openingHours
    .replace(/Mo/g, "月")
    .replace(/Tu/g, "火")
    .replace(/We/g, "水")
    .replace(/Th/g, "木")
    .replace(/Fr/g, "金")
    .replace(/Sa/g, "土")
    .replace(/Su/g, "日")
    .replace(/PH/g, "祝")
    .replace(/off/g, "休");
}

/** 問い合わせ文（Overpass QL）をサーバーに送る。1台目がだめなら次のサーバーへ */
async function runQuery(query: string, signal?: AbortSignal): Promise<OsmElement[]> {
  let lastProblem = "";
  for (const server of OVERPASS_SERVERS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const abortWithCaller = () => controller.abort();
    signal?.addEventListener("abort", abortWithCaller);
    try {
      const response = await fetch(server, {
        method: "POST",
        body: "data=" + encodeURIComponent(query),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: controller.signal,
      });
      const text = await response.text();
      if (!response.ok) {
        lastProblem =
          response.status === 429 || response.status === 504
            ? "サーバーが混み合っています"
            : `サーバーエラー（${response.status}）`;
        continue;
      }
      // 混雑時は成功(200)でも HTML のエラーページが返ることがあるので、JSON として読めるか確かめる
      let result: { elements?: OsmElement[]; remark?: string };
      try {
        result = JSON.parse(text);
      } catch {
        lastProblem = "サーバーが混み合っています";
        continue;
      }
      // remark はタイムアウトなどの実行時エラーの知らせ
      if (!result.elements?.length && result.remark) {
        lastProblem = "サーバーが混み合っています";
        continue;
      }
      return result.elements ?? [];
    } catch (error) {
      if (signal?.aborted) throw error;
      lastProblem = controller.signal.aborted ? "サーバーの応答がありません" : "接続できません";
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abortWithCaller);
    }
  }
  throw new Error(
    `スタンド情報（OpenStreetMap）を取得できません：${lastProblem || "接続できません"}。少し待って再検索してください。`,
  );
}

/** Overpass の結果を、このアプリのスタンド情報の形にする（閉鎖・関係者専用の店と重複は除く） */
function toStationInfos(elements: OsmElement[]): StationInfo[] {
  const seen = new Set<string>();
  const stations: StationInfo[] = [];
  for (const element of elements) {
    const tags = element.tags ?? {};
    const lat = element.lat ?? element.center?.lat,
      lon = element.lon ?? element.center?.lon;
    if (lat == null || lon == null) continue;
    if (/^(private|no)$/.test(tags.access ?? "") || tags.disused === "yes") continue;
    const brandName = tags["brand:ja"] ?? tags.brand ?? tags.operator ?? "";
    const name =
      tags["name:ja"] ??
      tags.name ??
      (brandName ? `${brandName}（名称未登録）` : "ガソリンスタンド（名称未登録）");
    // 同じ店が「点」と「建物」の両方で登録されていることがあるので、名前と位置で重複を除く
    const duplicateKey = `${name}@${lat.toFixed(4)},${lon.toFixed(4)}`;
    if (seen.has(duplicateKey)) continue;
    seen.add(duplicateKey);
    stations.push({
      id: `osm-${element.type}-${element.id}`,
      name,
      brand: detectBrand(`${brandName} ${name}`),
      location: { lat, lng: lon },
      address: addressFromTags(tags),
      prices: { regular: null, premium: null, diesel: null }, // OSM には価格がない
      hours: openingHoursText(tags.opening_hours),
      openNow: undefined,
      source: "osm",
    });
  }
  return stations;
}

/** 折れ線（points）から2km以内のスタンドを探す */
export async function findFuelStationsAlongLine(
  points: LatLng[],
  signal?: AbortSignal,
): Promise<StationInfo[]> {
  const line = points.map((point) => `${point.lat.toFixed(5)},${point.lng.toFixed(5)}`).join(",");
  const query = `[out:json][timeout:25];nwr["amenity"="fuel"](around:2000,${line});out center tags 300;`;
  return toStationInfos(await runQuery(query, signal));
}

/** ある地点から radiusKm 以内のスタンドを探す */
export async function findFuelStationsAround(
  position: LatLng,
  radiusKm: number,
  signal?: AbortSignal,
): Promise<StationInfo[]> {
  const query = `[out:json][timeout:25];nwr["amenity"="fuel"](around:${Math.round(radiusKm * 1000)},${position.lat.toFixed(5)},${position.lng.toFixed(5)});out center tags 200;`;
  return toStationInfos(await runQuery(query, signal));
}
