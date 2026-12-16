/**
 * 端末の判定（Apple 端末か、iOS のバージョンはいくつか）と、現在地の取得。
 */
import type { LatLng } from "@/types";

/** iPhone / iPad / Mac なら true（Appleマップのボタンを出すかどうかに使う） */
export const isAppleDevice = () =>
  typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

/** iOS のバージョン（例：18.3 → 18.03）。iPhone/iPad 以外は null */
export function iosVersion(
  userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "",
): number | null {
  const match =
    userAgent.match(/(?:iPhone|iPad|iPod).*? OS (\d+)_(\d+)/) ??
    userAgent.match(/Version\/(\d+)\.(\d+).*Mobile.*Safari/);
  return match ? Number(match[1]) + Number(match[2]) / 100 : null;
}

/** Appleマップに経由地を渡せるか（新しい URL 形式は iOS 18.4 以降。iOS 以外は対応扱い） */
export function supportsAppleMapsWaypoints(): boolean {
  const version = iosVersion();
  return version === null || version >= 18.04;
}

/** 端末の現在地を取得する（位置情報の許可が必要） */
export function getCurrentPosition(): Promise<LatLng> {
  return new Promise<LatLng>((resolve, reject) => {
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
        () => reject(new Error("現在地を取得できません（位置情報の許可を確認してください）")),
        { enableHighAccuracy: true, timeout: 10000 },
      );
    } catch {
      reject(new Error("この環境では位置情報を利用できません"));
    }
  });
}
