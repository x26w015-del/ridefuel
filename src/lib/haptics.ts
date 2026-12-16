/**
 * タップ時のバイブレーション（対応している端末だけ。設定で OFF にできる）。
 */

let vibrationEnabled = true;

/** 設定画面の「タップ時のバイブ」に合わせて ON/OFF を切り替える */
export const setVibrationEnabled = (enabled: boolean) => {
  vibrationEnabled = enabled;
};

/** 端末を振動させる（pattern はミリ秒。配列なら「振動・休み・振動…」） */
export function vibrate(pattern: number | number[] = 12) {
  try {
    if (vibrationEnabled && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    /* 振動に対応していない端末では何もしない */
  }
}
