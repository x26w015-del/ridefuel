/**
 * localStorage への保存と読み込み。
 * プライベートモードなど使えない環境でもエラーで止まらないようにする。
 */

/** 保存済みの値を読む。保存されていない・読めないときは fallback を返す */
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** 値を JSON にして保存する */
export function saveToStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 保存できない環境では何もしない */
  }
}
