/**
 * Google の API キーの置き場所。設定画面で保存したキーを、起動時と保存時にここへ入れる。
 * キーは端末の localStorage にだけ保存され、ソースコードやビルド結果には入らない。
 */

let apiKey = "";

/** 設定画面で入力されたキーをセットする */
export const setGoogleApiKey = (key: string) => {
  apiKey = key.trim();
};

/** 今のキー */
export const googleApiKey = () => apiKey;

/** キーが設定されているか（短すぎるものは無効とみなす） */
export const hasGoogleApiKey = () => apiKey.length > 10;
