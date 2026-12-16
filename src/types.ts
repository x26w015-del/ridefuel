/**
 * アプリ全体で使う「データの形」の定義。
 * 車両・ルート・ガソリンスタンド・履歴など、複数のファイルで共有する型をここにまとめている。
 */

/** 燃料の種類 */
export type FuelType = "regular" | "premium" | "diesel";

/** 燃料の種類の表示名 */
export const FUEL_LABEL: Record<FuelType, string> = {
  regular: "レギュラー",
  premium: "ハイオク",
  diesel: "軽油",
};

/** 緯度・経度 */
export type LatLng = { lat: number; lng: number };

/** バイクか車か（アイコンの出し分けに使う） */
export type VehicleKind = "bike" | "car";

/** 車両一覧のタブ分類：バイク / 軽・コンパクト / SUV・ミニバン・セダン */
export type VehicleCategory = "bike" | "compact" | "large";

/**
 * 車両。自分で登録した車両は localStorage（rf.vehicles）にこの形のまま保存されるため、
 * 項目名を変えると保存済みデータが読めなくなる。変更しないこと。
 */
export interface Vehicle {
  id: string;
  name: string;
  maker?: string;
  model?: string;
  cat?: VehicleCategory;
  alias?: string; // 検索用の読み・別名
  kind: VehicleKind;
  tankL: number; // タンク容量（L）
  kmPerL: number; // 燃費（km/L）
  fuel: FuelType;
  preset?: boolean; // アプリに最初から入っている車両なら true
}

/** 検索したルート（出発地 → 目的地） */
export interface Route {
  origin: string; // 画面に出す出発地の名前
  destination: string; // 画面に出す目的地の名前
  distanceKm: number;
  durationMin: number;
  path: LatLng[]; // 道の形（緯度経度の列）
  cumulativeKm: number[]; // path の各点が出発地から何km地点か（path と同じ長さ）
  source: "google" | "osm" | "demo"; // どこから取得したルートか
}

/** ガソリンスタンド情報の取得元 */
export type StationSource = "google" | "osm";

/** API から取ってきたままのスタンド情報（ルートとの位置関係はまだ付いていない） */
export interface StationInfo {
  id: string;
  name: string;
  brand: string;
  location: LatLng;
  address?: string;
  prices: Partial<Record<FuelType, number | null>>; // 円/L。分からなければ null
  hours: string;
  openNow?: boolean; // 営業中か（分からなければ undefined）
  source: StationSource;
}

/** ルートとの位置関係を付けたスタンド */
export interface Station extends StationInfo {
  kmAlongRoute: number; // ルート上で出発地から何km地点のそばにあるか
  detourKm: number; // 寄り道で余分に走る距離（往復）
}

/** 目的地まで届くかの判定：余裕あり / ギリギリ / 給油必須 */
export type Reach = "ok" | "tight" | "must";

/** 検索履歴の1件（localStorage の rf.history に保存。項目名は変えないこと） */
export interface HistoryItem {
  origin: string;
  via?: string; // 以前のバージョンの名残。今は使っていない
  destination: string;
  distanceKm: number;
  at: number; // 検索した日時（ミリ秒）
}

/** 価格メモ。キーは「スタンドID:燃料の種類」、値は円/L（localStorage の rf.memo に保存） */
export type PriceMemo = Record<string, number>;
