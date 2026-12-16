/**
 * 円弧の燃料ゲージ（車両カードの残量表示）と、残量に応じた色。
 */
import { LOW_FUEL_PERCENT } from "@/lib/fuelPlan";

/** 残量に応じた色：10%以下＝赤 / 20%以下＝アンバー / それより多い＝グリーン */
export const fuelLevelColor = (percent: number) =>
  percent <= 10
    ? "var(--c-danger)"
    : percent <= LOW_FUEL_PERCENT
      ? "var(--c-amber)"
      : "var(--c-go)";

/** 円の3/4を使った燃料ゲージ。children は中央に表示する */
export function FuelRing({
  pct,
  size = 56,
  stroke = 7,
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcRatio = 0.75; // 円周の3/4だけ使う（下側を空ける）
  const filledRatio = Math.max(0, Math.min(100, pct)) / 100;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {/* 135度回して、空いている1/4が真下に来るようにする */}
      <svg width={size} height={size} style={{ transform: "rotate(135deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-track)"
          strokeWidth={stroke}
          strokeDasharray={`${circumference * arcRatio} ${circumference}`}
          strokeLinecap="round"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={fuelLevelColor(pct)}
          strokeWidth={stroke}
          strokeDasharray={`${Math.max(0.001, circumference * arcRatio * filledRatio)} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray .35s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}
