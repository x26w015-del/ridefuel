/**
 * Google Places API (New)：ガソリンスタンドを検索する（ルート沿い / ある地点の周辺）。
 * 設定画面で Google の API キーを入れたときだけ使う。価格（fuelOptions）
 * が登録されていれば価格も取れる。
 */
import { detectBrand } from "@/lib/brands";
import { googleApiKey } from "./googleApiKey";
import type { FuelType, LatLng, StationInfo } from "@/types";

/** 受け取る項目（必要な項目だけ指定すると速く・安くなる） */
const FIELD_MASK =
  "places.id,places.displayName,places.location,places.shortFormattedAddress,places.fuelOptions,places.currentOpeningHours.openNow,places.regularOpeningHours.weekdayDescriptions,nextPageToken";

/** Google の燃料の種類 → このアプリの燃料の種類 */
const GOOGLE_FUEL_TYPES: Record<FuelType, string[]> = {
  regular: ["REGULAR_UNLEADED"],
  premium: ["PREMIUM", "SP100"],
  diesel: ["DIESEL"],
};

/** 検索の共通条件：日本語で「ガソリンスタンド」に絞る */
const BASE_REQUEST = {
  textQuery: "ガソリンスタンド",
  includedType: "gas_station",
  strictTypeFiltering: true,
  languageCode: "ja",
  regionCode: "JP",
  pageSize: 20,
};

/** Places API が返す1件の形（使う項目だけ） */
type GooglePlace = {
  id: string;
  displayName?: { text: string };
  location: { latitude: number; longitude: number };
  shortFormattedAddress?: string;
  fuelOptions?: { fuelPrices?: { type: string; price?: { units?: string; nanos?: number } }[] };
  currentOpeningHours?: { openNow?: boolean };
  regularOpeningHours?: { weekdayDescriptions?: string[] };
};

/** Places API の1件を、このアプリのスタンド情報の形にする */
function toStationInfo(place: GooglePlace): StationInfo {
  const prices: StationInfo["prices"] = { regular: null, premium: null, diesel: null };
  for (const fuelPrice of place.fuelOptions?.fuelPrices ?? []) {
    // 価格は「円の整数部分(units)」と「10億分の1の端数(nanos)」に分かれて返ってくる
    const yen = Number(fuelPrice.price?.units ?? 0) + (fuelPrice.price?.nanos ?? 0) / 1e9;
    (Object.keys(GOOGLE_FUEL_TYPES) as FuelType[]).forEach((fuel) => {
      if (GOOGLE_FUEL_TYPES[fuel].includes(fuelPrice.type) && yen > 0)
        prices[fuel] = Math.round(yen * 10) / 10;
    });
  }
  const name = place.displayName?.text ?? "ガソリンスタンド";
  // weekdayDescriptions は月曜はじまり。getDay() は日曜=0 なので並びを合わせる
  const todayIndex = (new Date().getDay() + 6) % 7;
  const todayHours = place.regularOpeningHours?.weekdayDescriptions?.[todayIndex];
  return {
    id: place.id,
    name,
    brand: detectBrand(name),
    location: { lat: place.location.latitude, lng: place.location.longitude },
    address: place.shortFormattedAddress,
    prices,
    hours: todayHours ? todayHours.replace(/^[^:：]+[:：]\s*/, "") : "営業時間不明",
    openNow: place.currentOpeningHours?.openNow,
    source: "google",
  };
}

/** 検索を実行する（1回20件まで。次のページがあれば最大3ページ＝60件まで取る） */
async function searchGasStations(request: object, signal?: AbortSignal): Promise<StationInfo[]> {
  const places: GooglePlace[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < 3; page++) {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": googleApiKey(),
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify({ ...request, pageToken }),
    });
    if (!response.ok) throw new Error(`Places API ${response.status}`);
    const result = await response.json();
    places.push(...(result.places ?? []));
    pageToken = result.nextPageToken;
    if (!pageToken) break;
  }
  return places.map(toStationInfo);
}

/** ルート沿いのスタンドを探す（encodedPolyline はルートの形） */
export const searchGasStationsAlongRoute = (encodedPolyline: string, signal?: AbortSignal) =>
  searchGasStations(
    { ...BASE_REQUEST, searchAlongRouteParameters: { polyline: { encodedPolyline } } },
    signal,
  );

/** ある地点の周辺（radiusKm 以内を優先）のスタンドを近い順に探す */
export const searchGasStationsNear = (position: LatLng, radiusKm: number, signal?: AbortSignal) =>
  searchGasStations(
    {
      ...BASE_REQUEST,
      rankPreference: "DISTANCE",
      locationBias: {
        circle: {
          center: { latitude: position.lat, longitude: position.lng },
          radius: radiusKm * 1000,
        },
      },
    },
    signal,
  );
