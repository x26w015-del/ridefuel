/**
 * 出発地・目的地とルート検索。検索履歴（rf.history）の保存と、現在地の取得もここで行う。
 */
import { useEffect, useState } from "react";
import { getCurrentPosition } from "@/lib/device";
import { nearestMajorPlace } from "@/lib/majorPlaces";
import { searchRoute } from "@/lib/routeSearch";
import type { HistoryItem, LatLng, Route } from "@/types";
import { useStoredState } from "./useStoredState";

/** 起動時に表示するルート */
const DEFAULT_ORIGIN = "東京・日本橋";
const DEFAULT_DESTINATION = "箱根・芦ノ湖（元箱根港）";
/** 検索履歴を残す件数 */
const HISTORY_LIMIT = 6;

/**
 * settingsReady：設定（API キー）の読み込みが終わったら最初の検索をする
 * onNewRoute：新しいルートが決まったとき（選んでいたスタンドを外すため）
 * onError：エラーをお知らせに出す
 */
export function useRouteSearch(options: {
  settingsReady: boolean;
  onNewRoute: () => void;
  onError: (message: string) => void;
}) {
  const [origin, setOrigin] = useState(DEFAULT_ORIGIN);
  const [destination, setDestination] = useState(DEFAULT_DESTINATION);
  const [currentPosition, setCurrentPosition] = useState<LatLng>();
  const [route, setRoute] = useState<Route | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [notice, setNotice] = useState<string>(); // デモルートを使ったときの注意書き
  const [isLocating, setIsLocating] = useState(false);
  const [history, setHistory, historyStatus] = useStoredState<HistoryItem[]>("rf.history", []);

  /** ルートを検索する。成功したら出発地・目的地を確定して履歴に残す */
  const search = async (newOrigin = origin, newDestination = destination) => {
    setIsSearching(true);
    try {
      const result = await searchRoute({
        origin: newOrigin,
        destination: newDestination,
        currentPosition,
      });
      setOrigin(newOrigin);
      setDestination(newDestination);
      setRoute(result.route);
      setNotice(result.note);
      options.onNewRoute();
      // 同じ区間の古い履歴は消して、先頭に追加する
      setHistory((items) =>
        [
          {
            origin: newOrigin,
            destination: newDestination,
            distanceKm: result.route.distanceKm,
            at: Date.now(),
          },
          ...items.filter(
            (item) => !(item.origin === newOrigin && item.destination === newDestination),
          ),
        ].slice(0, HISTORY_LIMIT),
      );
    } catch (error) {
      options.onError((error as Error).message);
    } finally {
      setIsSearching(false);
    }
  };

  // 設定と履歴の読み込みが終わったら、最初の1回の検索をする
  useEffect(() => {
    if (options.settingsReady && historyStatus.loaded) search();
  }, [options.settingsReady, historyStatus.loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 現在地を取得して「現在地（新宿付近）」の形で setPlace に渡す（出発地の入力欄用） */
  const fillCurrentLocation = (setPlace: (place: string) => void) => {
    setIsLocating(true);
    getCurrentPosition()
      .then((position) => {
        setCurrentPosition(position);
        setPlace(`現在地（${nearestMajorPlace(position)}付近）`);
      })
      .catch((error) => options.onError((error as Error).message))
      .finally(() => setIsLocating(false));
  };

  return {
    origin,
    destination,
    route,
    isSearching,
    notice,
    currentPosition,
    isLocating,
    history,
    clearHistory: () => setHistory([]),
    search,
    fillCurrentLocation,
  };
}
