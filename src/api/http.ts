/**
 * 外部 API を呼ぶときの共通処理（タイムアウト付きの JSON 取得）。
 */

/** URL から JSON を取得する。timeoutMs を過ぎたら中断してエラーにする */
export async function fetchJson(url: string, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "Accept-Language": "ja" },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
