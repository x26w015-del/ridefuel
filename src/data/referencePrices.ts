/**
 * 参考価格（円/L）。スタンドの価格が分からないときに、金額の計算に使う全国平均の目安。
 */
import type { FuelType } from "@/types";

/**
 * 2026年12月時点の目安。
 * レギュラーは政府の補助金による全国平均の目安（174円・12/10〜）、ハイオクはその+11円、
 * 軽油は直近の全国平均（11/24 159.5円）に同額の引き上げを加えた概算。
 */
export const REFERENCE_PRICE: Record<FuelType, number> = {
  regular: 174,
  premium: 185,
  diesel: 163,
};

/** 参考価格の注記（画面に表示する） */
export const REFERENCE_PRICE_NOTE = "全国平均の目安（2026年12月）";
