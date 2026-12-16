/**
 * localStorage と連動する state。画面の最初の表示のあとで保存値を読み込み、
 * 以後は変わるたびに保存する。
 */
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { loadFromStorage, saveToStorage } from "@/lib/storage";

export interface StoredStateStatus {
  loaded: boolean; // 保存値の読み込みが終わったか
  hadSavedValue: boolean; // 読み込んだ時点で保存値があったか（初回起動の判定に使う）
}

/** key に保存される state。読み込みが終わるまでは initialValue を使う */
export function useStoredState<T>(
  key: string,
  initialValue: T,
): [T, Dispatch<SetStateAction<T>>, StoredStateStatus] {
  const [value, setValue] = useState<T>(initialValue);
  const [status, setStatus] = useState<StoredStateStatus>({ loaded: false, hadSavedValue: false });

  // 最初の1回だけ保存値を読む
  useEffect(() => {
    const saved = loadFromStorage<T | null>(key, null);
    if (saved !== null) setValue(saved);
    setStatus({ loaded: true, hadSavedValue: saved !== null });
  }, [key]);

  // 読み込みが終わってからは、変わるたびに保存する（読み込み前に初期値で上書きしないため）
  useEffect(() => {
    if (status.loaded) saveToStorage(key, value);
  }, [key, value, status.loaded]);

  return [value, setValue, status];
}
