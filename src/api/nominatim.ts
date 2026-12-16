/**
 * Nominatim（OpenStreetMap の住所検索）：地名や住所を座標に変換する。APIキー不要。
 * 利用規約：https://operations.osmfoundation.org/policies/nominatim/
 */
import { fetchJson } from "./http";
import type { LatLng } from "@/types";

/**
 * 地名・住所を検索して、最初に見つかった1件の座標を返す（日本国内に限定）。見つからなければ null
 */
export async function searchPlace(
  query: string,
): Promise<{ position: LatLng; label: string } | null> {
  const results = await fetchJson(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=jp&accept-language=ja&q=${encodeURIComponent(query)}`,
  );
  const first = results?.[0];
  return first
    ? { position: { lat: Number(first.lat), lng: Number(first.lon) }, label: first.name || query }
    : null;
}
