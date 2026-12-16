/**
 * ライト / ダークの切り替え。「端末」を選んだときは端末の設定に合わせる。
 * 決まったテーマは <html data-theme> に反映する。
 */
import { useEffect, useState } from "react";
import type { ThemePreference } from "./useSettings";

export type Theme = "light" | "dark";

/** 実際に使うテーマを決めて画面に反映し、その値を返す */
export function useAppliedTheme(preference: ThemePreference): Theme {
  const [systemTheme, setSystemTheme] = useState<Theme>("dark");

  // 端末のライト/ダーク設定を見張る
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-color-scheme: light)");
    const update = () => setSystemTheme(query?.matches ? "light" : "dark");
    update();
    query?.addEventListener?.("change", update);
    return () => query?.removeEventListener?.("change", update);
  }, []);

  const theme = preference === "system" ? systemTheme : preference;

  // CSS の色の切り替えは <html data-theme="light|dark"> で行う。ブラウザ上部の色も合わせる
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#f5f7fa" : "#0f141a");
  }, [theme]);

  return theme;
}
