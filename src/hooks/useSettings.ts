/**
 * アプリの設定（テーマ・Google の API キー・走り方・バイブ）。
 * localStorage の rf.settings に丸ごと保存する。
 */
import { useCallback, useEffect, useState } from "react";
import { setGoogleApiKey } from "@/api/googleApiKey";
import type { DriveMode } from "@/data/driveModes";
import { setVibrationEnabled } from "@/lib/haptics";
import { loadFromStorage, saveToStorage } from "@/lib/storage";

export type ThemePreference = "system" | "light" | "dark";

/** 保存される設定の形（項目名を変えると保存済みの設定が読めなくなるので注意） */
export interface AppSettings {
  theme: ThemePreference;
  googleKey: string;
  driveMode: DriveMode;
  vibrate: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  googleKey: "",
  driveMode: "normal",
  vibrate: true,
};
const STORAGE_KEY = "rf.settings";

/** 設定を API キー・バイブの各モジュールにも反映する */
function applySettings(settings: AppSettings) {
  setGoogleApiKey(settings.googleKey);
  setVibrationEnabled(settings.vibrate);
}

/** 設定を読み書きするフック。loaded は保存値の読み込みが終わったか */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // 新しい項目が増えても困らないよう、初期値に保存値を重ねる
    const restored = {
      ...DEFAULT_SETTINGS,
      ...loadFromStorage<Partial<AppSettings>>(STORAGE_KEY, {}),
    };
    applySettings(restored);
    setSettings(restored);
    setLoaded(true);
  }, []);

  /** 一部の項目だけ変更して保存する */
  const updateSettings = useCallback((changes: Partial<AppSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...changes };
      applySettings(next);
      saveToStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { settings, updateSettings, loaded };
}
