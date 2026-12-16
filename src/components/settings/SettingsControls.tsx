/**
 * 設定画面の部品：見出し付きのまとまり、1行の項目、切り替えボタン（セグメント）、ON/OFF スイッチ。
 */
import { TapButton } from "../ui/TapButton";

/** 見出し付きの白いまとまり。中の行の間に区切り線を引く */
export function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 first:mt-0">
      <h2 className="mb-2 px-4 text-[13px] font-semibold text-muted">{title}</h2>
      <div className="overflow-hidden rounded-2xl bg-panel shadow-card [&>*+*]:border-t [&>*+*]:border-line">
        {children}
      </div>
    </section>
  );
}

/** 左に項目名、右に操作部品を置く1行 */
export function SettingsRow({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[56px] items-center gap-3 px-4">
      <span className="flex-1 text-[16px]">{label}</span>
      {children}
    </div>
  );
}

/** いくつかの選択肢から1つ選ぶボタン（iOS のセグメント風） */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex rounded-[10px] bg-well p-[3px]" role="radiogroup">
      {options.map(([key, label]) => (
        <TapButton
          key={key}
          role="radio"
          aria-checked={value === key}
          onClick={() => onChange(key)}
          className={`h-9 min-w-[52px] rounded-[8px] px-2.5 text-[13px] font-semibold ${value === key ? "bg-panel text-fg shadow-card" : "text-muted"}`}
        >
          {label}
        </TapButton>
      ))}
    </div>
  );
}

/** ON/OFF のスイッチ（行全体が押せる） */
export function SettingsSwitch({
  label,
  on,
  onClick,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="flex min-h-[56px] w-full items-center gap-3 px-4 text-left"
    >
      <span className="flex-1 text-[16px]">{label}</span>
      <span
        className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${on ? "bg-go" : "bg-track"}`}
      >
        <span
          className={`absolute top-[2px] h-[27px] w-[27px] rounded-full bg-[#fff] shadow-[0_2px_6px_rgba(0,0,0,.2)] transition-all ${on ? "left-[22px]" : "left-[2px]"}`}
        />
      </span>
    </button>
  );
}
