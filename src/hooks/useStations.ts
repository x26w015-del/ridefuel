/**
 * ガソリンスタンドの検索状態（検索中・結果・エラー）。ルートが変わるたびにルート沿いを検索し直す。
 */
import { useCallback, useEffect, useState } from "react";
import { getCurrentPosition } from "@/lib/device";
import { findStationsAlongRoute, findStationsNear } from "@/lib/stationSearch";
import type { LatLng, Route, Station, StationSource } from "@/types";

/** route＝ルート沿い / near＝現在地周辺 */
export type StationSearchMode = "route" | "near";

export interface StationSearchState {
  status: "idle" | "loading" | "ok" | "error";
  stations: Station[];
  source?: StationSource;
  error?: string;
  mode: StationSearchMode;
}

export function useStations(route: Route | null, currentPosition: LatLng | undefined) {
  const [state, setState] = useState<StationSearchState>({
    status: "idle",
    stations: [],
    mode: "route",
  });

  /** 指定した範囲でスタンドを検索する */
  const search = useCallback(
    async (mode: StationSearchMode) => {
      setState((previous) => ({ ...previous, mode, status: "loading", error: undefined }));
      try {
        const result =
          mode === "route"
            ? route
              ? await findStationsAlongRoute(route)
              : { stations: [], source: "osm" as const }
            : await findStationsNear(currentPosition ?? (await getCurrentPosition()), route);
        setState({ status: "ok", stations: result.stations, source: result.source, mode });
      } catch (error) {
        const message = (error as Error).message || "通信エラー";
        // ブラウザが出す英語の通信エラーは、日本語の説明に置き換える
        const isNetworkError = /Failed to fetch|NetworkError|Load failed/i.test(message);
        setState({
          status: "error",
          stations: [],
          mode,
          error: isNetworkError
            ? "インターネットに接続できません（Claudeアプリ内のプレビューでは取得できません）。"
            : message,
        });
      }
    },
    [route, currentPosition],
  );

  // ルートが変わったらルート沿いを検索し直す
  useEffect(() => {
    if (route) search("route");
  }, [route]); // eslint-disable-line react-hooks/exhaustive-deps

  return { state, search };
}
