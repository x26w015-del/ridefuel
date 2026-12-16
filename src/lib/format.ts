/**
 * 画面に出す数値・文字の整形（距離、金額、地名）。
 */

/** 距離を「850m」「3.7km」「76km」のように表示する */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(0, Math.round((km * 1000) / 10) * 10)}m`;
  if (km < 10) return `${km.toFixed(1)}km`;
  return `${Math.round(km)}km`;
}

/** 金額を「¥1,598」のように表示する */
export function formatYen(amount: number): string {
  return "¥" + Math.round(amount).toLocaleString("ja-JP");
}

/** 「現在地」を含む地名かどうか（「現在地（新宿付近）」など） */
export const isCurrentLocation = (place: string) => /現在地/.test(place);

/** 画面に出す地名。「現在地（新宿付近）」は「現在地」とだけ表示する */
export const displayPlaceName = (place: string) => (isCurrentLocation(place) ? "現在地" : place);
