/**
 * 行き先画面に出す「日帰りツーリング定番コース」の一覧。
 */
import { distanceBetweenKm } from "@/lib/geo";
import { DEMO_ROUTES, MAJOR_PLACES } from "./demoRoutes";

export interface Course {
  id: string;
  title: string;
  origin: string;
  destination: string;
  distanceKm: number;
  elevGain: number; // 獲得標高（m）
  tag: string; // 「峠・温泉」などの見どころ
}

/** 主要地名2つからコースを作る。距離は直線距離 × 1.28（道路は直線より遠回りになるため） */
function courseBetweenPlaces(
  id: string,
  origin: string,
  destination: string,
  tag: string,
  elevGain: number,
): Course {
  const from = { lat: MAJOR_PLACES[origin][0], lng: MAJOR_PLACES[origin][1] };
  const to = { lat: MAJOR_PLACES[destination][0], lng: MAJOR_PLACES[destination][1] };
  return {
    id,
    title: `${origin} → ${destination}`,
    origin,
    destination,
    distanceKm: Math.round(distanceBetweenKm(from, to) * 1.28),
    elevGain,
    tag,
  };
}

/** 日帰りツーリング定番コース（デモルート4本＋2本） */
export const CLASSIC_COURSES: Course[] = [
  ...DEMO_ROUTES.map((route) => ({
    id: route.id,
    title: route.title,
    origin: route.origin,
    destination: route.destination,
    distanceKm: route.distanceKm,
    elevGain: route.elevGain,
    tag: route.tag,
  })),
  courseBetweenPlaces("nikko", "東京", "日光", "いろは坂", 1180),
  courseBetweenPlaces("karuizawa", "大宮", "軽井沢", "碓氷峠", 990),
];
