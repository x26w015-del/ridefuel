/**
 * 「現在のガソリン残量」の入力：燃料計のような半円メーター、スライダー、±5%、目盛りボタン。
 */
import { Minus, Plus } from "lucide-react";
import type { Vehicle } from "@/types";
import { fuelLevelColor } from "../ui/FuelRing";
import { TapButton } from "../ui/TapButton";

/** 燃料計の目盛りに合わせたボタン */
const GAUGE_PRESETS: [string, number][] = [
  ["E", 10],
  ["¼", 25],
  ["半分", 50],
  ["¾", 75],
  ["満タン", 100],
];
/** 入力できる残量の範囲（%） */
const MIN_PERCENT = 5,
  MAX_PERCENT = 100;

/** 半円のメーター（E〜F）。残量の位置に白いつまみを描く */
function GaugeArc({ percent }: { percent: number }) {
  const width = 300,
    height = 170,
    centerX = width / 2,
    centerY = 150,
    radius = 122,
    strokeWidth = 20;
  /** 残量 p%（0=E 左端、100=F 右端）の、半円上の座標 */
  const pointAt = (p: number, r = radius) => {
    const angle = Math.PI * (1 - p / 100);
    return [centerX + Math.cos(angle) * r, centerY - Math.sin(angle) * r] as const;
  };
  /** from% から to% までの円弧の SVG パス */
  const arcPath = (from: number, to: number) => {
    const [x1, y1] = pointAt(from),
      [x2, y2] = pointAt(to);
    return `M${x1} ${y1} A${radius} ${radius} 0 0 1 ${x2} ${y2}`;
  };
  const [knobX, knobY] = pointAt(percent);
  const color = fuelLevelColor(percent);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto block w-full max-w-[320px]"
      aria-hidden
    >
      <path
        d={arcPath(0, 100)}
        fill="none"
        stroke="var(--c-track)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d={arcPath(0, Math.max(0.5, percent))}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        style={{ transition: "d .25s ease" }}
      />
      {/* ¼・½・¾ の目盛り */}
      {[25, 50, 75].map((tick) => {
        const [x1, y1] = pointAt(tick, radius - strokeWidth / 2 - 6),
          [x2, y2] = pointAt(tick, radius - strokeWidth / 2 - 12);
        return (
          <line
            key={tick}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--c-subtle)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
      <text
        x={pointAt(0)[0]}
        y={centerY + 20}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="var(--c-danger)"
      >
        E
      </text>
      <text
        x={pointAt(100)[0]}
        y={centerY + 20}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="var(--c-muted)"
      >
        F
      </text>
      <circle
        cx={knobX}
        cy={knobY}
        r={strokeWidth / 2 + 3}
        fill="#fff"
        stroke={color}
        strokeWidth="4"
        style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,.2))" }}
      />
    </svg>
  );
}

/** vehicle はタンク容量の表示用、effectiveVehicle は走れる距離の計算用（走り方で補正した燃費） */
export function FuelGauge({
  vehicle,
  effectiveVehicle,
  percent,
  onChange,
}: {
  vehicle: Vehicle;
  effectiveVehicle: Vehicle;
  percent: number;
  onChange: (percent: number) => void;
}) {
  const liters = (vehicle.tankL * percent) / 100;
  const setPercent = (value: number) =>
    onChange(Math.max(MIN_PERCENT, Math.min(MAX_PERCENT, Math.round(value))));
  // スライダーの色を塗る範囲（5〜100% を 0〜100% の幅に直す）
  const sliderFill = `${((percent - MIN_PERCENT) / (MAX_PERCENT - MIN_PERCENT)) * 100}%`;
  return (
    <div>
      <h2 className="text-[20px] font-bold">現在のガソリン残量</h2>
      <p className="mt-0.5 text-[13px] leading-snug text-muted">
        燃料計の目盛りに合わせてください（{vehicle.model ?? vehicle.name}・タンク{vehicle.tankL}L）
      </p>
      <div className="relative mt-3">
        <GaugeArc percent={percent} />
        <div className="absolute inset-x-0 bottom-3 text-center leading-none">
          <span className="num text-[64px] font-bold tracking-tight">{percent}</span>
          <span className="num ml-0.5 text-[22px] font-semibold text-muted">%</span>
        </div>
      </div>
      <div className="mx-auto mt-1 grid max-w-[300px] grid-cols-2 divide-x divide-line text-center">
        <div className="leading-tight">
          <div className="num text-[22px] font-bold">
            {liters.toFixed(1)}
            <span className="text-[13px] font-semibold text-muted">L</span>
          </div>
          <div className="text-[12px] text-muted">残りの量</div>
        </div>
        <div className="leading-tight">
          <div className="num text-[22px] font-bold text-accent">
            {Math.round(liters * effectiveVehicle.kmPerL)}
            <span className="text-[13px] font-semibold text-muted">km</span>
          </div>
          <div className="text-[12px] text-muted">走れる距離（目安）</div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <TapButton
          aria-label="残量を5%減らす"
          onClick={() => setPercent(percent - 5)}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-panel2"
        >
          <Minus size={20} />
        </TapButton>
        <input
          type="range"
          min={MIN_PERCENT}
          max={MAX_PERCENT}
          step={1}
          value={percent}
          onChange={(event) => setPercent(Number(event.target.value))}
          aria-label="ガソリン残量（%）"
          className="fuel-range min-w-0 flex-1"
          style={{ "--p": sliderFill, "--fill": fuelLevelColor(percent) } as React.CSSProperties}
        />
        <TapButton
          aria-label="残量を5%増やす"
          onClick={() => setPercent(percent + 5)}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-panel2"
        >
          <Plus size={20} />
        </TapButton>
      </div>
      <div
        className="mt-3 grid grid-cols-5 gap-1 rounded-2xl bg-well p-1"
        role="group"
        aria-label="目盛りで選ぶ"
      >
        {GAUGE_PRESETS.map(([label, value]) => (
          <TapButton
            key={label}
            onClick={() => setPercent(value)}
            aria-pressed={percent === value}
            className={`flex h-12 flex-col items-center justify-center rounded-xl leading-tight ${percent === value ? "bg-panel text-fg shadow-card" : "text-fg2"}`}
          >
            <span className="text-[14px] font-semibold">{label}</span>
            <span className="num text-[11px] text-muted">{value}%</span>
          </TapButton>
        ))}
      </div>
    </div>
  );
}
