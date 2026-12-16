/**
 * 走り方による燃費の補正。カタログ燃費に係数を掛けて、実際の燃費に近づける。
 */

export type DriveMode = "mountain" | "city" | "normal" | "highway";

export const DRIVE_MODES: Record<DriveMode, { label: string; sub: string; factor: number }> = {
  mountain: { label: "峠道", sub: "アップダウン・低速ギア", factor: 0.85 },
  city: { label: "街乗り", sub: "信号・渋滞あり", factor: 0.92 },
  normal: { label: "標準", sub: "カタログ値どおり", factor: 1.0 },
  highway: { label: "高速巡航", sub: "一定速度で巡航", factor: 1.1 },
};
