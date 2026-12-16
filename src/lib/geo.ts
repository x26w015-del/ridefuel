/**
 * 地図まわりの計算：2点間の距離、ルート上の位置、ルートの形（ポリライン）の変換など。
 */
import type { LatLng } from "@/types";

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** 2点間の直線距離（km）。地球を球とみなして計算する（ハバーサイン公式） */
export function distanceBetweenKm(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * ルートの各点が「出発地から何km地点か」を並べた配列を作る。
 * totalKm を渡すと、直線を足し合わせた距離を実際の道路距離に合わせて伸び縮みさせる
 * （点と点の間を直線で結ぶと、カーブの分だけ実際より短くなるため）。
 */
export function cumulativeDistances(path: LatLng[], totalKm?: number): number[] {
  const distances = [0];
  for (let i = 1; i < path.length; i++)
    distances.push(distances[i - 1] + distanceBetweenKm(path[i - 1], path[i]));
  const straightTotal = distances[distances.length - 1] || 1;
  if (totalKm) return distances.map((km) => (km / straightTotal) * totalKm);
  return distances;
}

/** 点と点の間を細かく補間して、角ばったルートを滑らかにする（Catmull-Rom 曲線） */
export function smoothPath(points: LatLng[], stepKm = 0.4): LatLng[] {
  if (points.length < 2) return points;
  const result: LatLng[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    // 前後の点も使って、曲がり具合が自然につながるようにする
    const before = points[Math.max(0, i - 1)],
      start = points[i],
      end = points[i + 1],
      after = points[Math.min(points.length - 1, i + 2)];
    const divisions = Math.max(1, Math.ceil(distanceBetweenKm(start, end) / stepKm));
    for (let k = 0; k < divisions; k++) {
      const t = k / divisions,
        t2 = t * t,
        t3 = t2 * t;
      const curve = (p0: number, p1: number, p2: number, p3: number) =>
        0.5 *
        (2 * p1 +
          (-p0 + p2) * t +
          (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
          (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
      result.push({
        lat: curve(before.lat, start.lat, end.lat, after.lat),
        lng: curve(before.lng, start.lng, end.lng, after.lng),
      });
    }
  }
  result.push(points[points.length - 1]);
  return result;
}

/**
 * ある地点に一番近いルート上の位置を探す。
 * kmAlongRoute：その位置が出発地から何km地点か / distanceFromRouteKm：ルートから離れている距離
 */
export function projectOntoRoute(
  path: LatLng[],
  cumulativeKm: number[],
  point: LatLng,
): { kmAlongRoute: number; distanceFromRouteKm: number } {
  let best = { kmAlongRoute: 0, distanceFromRouteKm: Infinity };
  // 狭い範囲なので、緯度経度を km 単位の平面座標に直して計算する（経度1度の長さは緯度で変わる）
  const kmPerLngDegree = Math.cos(toRadians(point.lat)) * 111.32,
    kmPerLatDegree = 110.57;
  for (let i = 0; i < path.length - 1; i++) {
    // 線分 A→B を、point を原点とした座標で表す
    const ax = (path[i].lng - point.lng) * kmPerLngDegree,
      ay = (path[i].lat - point.lat) * kmPerLatDegree;
    const bx = (path[i + 1].lng - point.lng) * kmPerLngDegree,
      by = (path[i + 1].lat - point.lat) * kmPerLatDegree;
    const dx = bx - ax,
      dy = by - ay;
    const lengthSquared = dx * dx + dy * dy || 1e-9;
    // 線分上で point に一番近い位置（0=A, 1=B）
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared));
    const distance = Math.hypot(ax + dx * t, ay + dy * t);
    if (distance < best.distanceFromRouteKm) {
      best = {
        kmAlongRoute: cumulativeKm[i] + (cumulativeKm[i + 1] - cumulativeKm[i]) * t,
        distanceFromRouteKm: distance,
      };
    }
  }
  return best;
}

/** 長いルートを一定間隔で間引く（API に送る点の数を maxPoints 以下に抑えるため） */
export function thinOutPath(path: LatLng[], everyKm: number, maxPoints = 180): LatLng[] {
  const result = [path[0]];
  let sinceLastKm = 0;
  for (let i = 1; i < path.length; i++) {
    sinceLastKm += distanceBetweenKm(path[i - 1], path[i]);
    if (sinceLastKm >= everyKm) {
      result.push(path[i]);
      sinceLastKm = 0;
    }
  }
  result.push(path[path.length - 1]);
  // まだ多ければ間隔を広げてやり直す
  return result.length > maxPoints ? thinOutPath(path, everyKm * 1.6, maxPoints) : result;
}

/** Google 形式の「エンコード済みポリライン」文字列を、緯度経度の列に戻す */
export function decodePolyline(encoded: string): LatLng[] {
  let index = 0,
    lat = 0,
    lng = 0;
  const points: LatLng[] = [];
  while (index < encoded.length) {
    for (const axis of ["lat", "lng"] as const) {
      // 1文字に5ビットずつ詰められた差分値を取り出す
      let shift = 0,
        value = 0,
        chunk: number;
      do {
        chunk = encoded.charCodeAt(index++) - 63;
        value |= (chunk & 0x1f) << shift;
        shift += 5;
      } while (chunk >= 0x20);
      const delta = value & 1 ? ~(value >> 1) : value >> 1;
      if (axis === "lat") lat += delta;
      else lng += delta;
    }
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

/** 緯度経度の列を Google 形式のポリライン文字列にする（Places API の「ルート沿い検索」で使う） */
export function encodePolyline(points: LatLng[]): string {
  let encoded = "",
    previousLat = 0,
    previousLng = 0;
  const encodeValue = (value: number) => {
    value = value < 0 ? ~(value << 1) : value << 1;
    while (value >= 0x20) {
      encoded += String.fromCharCode((0x20 | (value & 0x1f)) + 63);
      value >>= 5;
    }
    encoded += String.fromCharCode(value + 63);
  };
  for (const point of points) {
    const lat = Math.round(point.lat * 1e5),
      lng = Math.round(point.lng * 1e5);
    encodeValue(lat - previousLat);
    encodeValue(lng - previousLng);
    previousLat = lat;
    previousLng = lng;
  }
  return encoded;
}

/** 種（seed）が同じなら毎回同じ並びになる乱数（デモルートの形を毎回同じにするため） */
export function seededRandom(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

/** 文字列から数値を作る（seededRandom の種に使う。FNV-1a ハッシュ） */
export function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}
