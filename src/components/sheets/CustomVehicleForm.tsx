/**
 * リストにない車種を自分で登録・編集するフォーム（全画面）。
 */
import { useState } from "react";
import { ChevronLeft, Trash2 } from "lucide-react";
import { FUEL_LABEL, type FuelType, type Vehicle } from "@/types";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { TapButton } from "../ui/TapButton";
import { VehicleIcon } from "../ui/VehicleIcon";

/** 燃費が分からない人向けの目安ボタン */
const FUEL_ECONOMY_HINTS: [string, number][] = [
  ["バイク平均", 28],
  ["軽自動車平均", 20],
  ["普通車平均", 15],
  ["SUV・ミニバン", 11],
];

/** 入力欄の見出しと中身 */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 first:mt-0">
      <div className="mb-2 px-1 text-[13px] font-semibold text-muted">{label}</div>
      {children}
    </div>
  );
}

/** initial があれば編集、null なら新規登録 */
export function CustomVehicleForm({
  initial,
  defaultName,
  onBack,
  onSave,
  onDelete,
}: {
  initial: Vehicle | null;
  defaultName?: string;
  onBack: () => void;
  onSave: (vehicle: Vehicle) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState(initial?.name ?? defaultName ?? "");
  const [kind, setKind] = useState<Vehicle["kind"]>(initial?.kind ?? "bike");
  const [kmPerLText, setKmPerLText] = useState(String(initial?.kmPerL ?? ""));
  const [tankText, setTankText] = useState(String(initial?.tankL ?? ""));
  const [fuel, setFuel] = useState<FuelType>(initial?.fuel ?? "regular");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const kmPerL = Number(kmPerLText),
    tankL = Number(tankText);
  // ありえない数字は受け付けない（燃費 100km/L 以上、タンク 200L 以上など）
  const isValid = name.trim() && kmPerL > 0 && kmPerL < 100 && tankL > 0 && tankL < 200;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    // 自作車両は分類タブ用に「バイク」か「SUV・ミニバン・セダン」に入れる
    onSave({
      id: initial?.id ?? `u-${Date.now()}`,
      name: name.trim(),
      model: name.trim(),
      kind,
      cat: kind === "bike" ? "bike" : "large",
      kmPerL,
      tankL,
      fuel,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[61] flex flex-col bg-ink"
      role="dialog"
      aria-modal
      aria-label="車種を登録"
    >
      <div
        className="flex h-[56px] shrink-0 items-center gap-1 px-2 pt-[env(safe-area-inset-top)]"
        style={{ boxSizing: "content-box" }}
      >
        <TapButton
          aria-label="戻る"
          onClick={onBack}
          className="flex h-12 items-center rounded-full pl-1 pr-3 text-[17px] text-accent"
        >
          <ChevronLeft size={28} />
          戻る
        </TapButton>
        <h1 className="text-[17px] font-semibold">{initial ? "マイ車両を編集" : "車種を登録"}</h1>
      </div>
      <form
        className="flex-1 overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4"
        onSubmit={submit}
      >
        <Field label="車種名">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="例：Honda CB250R"
            className="h-12 w-full rounded-xl bg-panel px-3.5 text-base text-fg shadow-card outline-none focus:ring-2 focus:ring-accent/40"
          />
        </Field>
        <Field label="タイプ">
          <div className="grid grid-cols-2 gap-2">
            {(["bike", "car"] as const).map((option) => (
              <TapButton
                key={option}
                onClick={() => setKind(option)}
                aria-pressed={kind === option}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl font-semibold ${kind === option ? "bg-accent text-onaccent" : "bg-panel text-fg2 shadow-card"}`}
              >
                <VehicleIcon kind={option} className="h-5 w-9" />
                {option === "bike" ? "バイク" : "自動車"}
              </TapButton>
            ))}
          </div>
        </Field>
        <Field label="実燃費（km/L）">
          <input
            inputMode="decimal"
            value={kmPerLText}
            onChange={(event) => setKmPerLText(event.target.value)}
            placeholder="わからなければ下から選択"
            className="num h-12 w-full rounded-xl bg-panel px-3.5 text-xl text-fg shadow-card outline-none placeholder:font-sans placeholder:text-[14px] focus:ring-2 focus:ring-accent/40"
          />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {FUEL_ECONOMY_HINTS.map(([label, value]) => (
              <TapButton
                key={label}
                onClick={() => setKmPerLText(String(value))}
                aria-pressed={kmPerL === value}
                className={`flex h-12 flex-col items-center justify-center rounded-xl leading-tight ${kmPerL === value ? "bg-accent/10 text-accent ring-1 ring-accent/40" : "bg-panel shadow-card"}`}
              >
                <span className="text-[10px] font-bold text-muted">{label}</span>
                <span className="num text-[15px] font-bold">{value}km/L</span>
              </TapButton>
            ))}
          </div>
        </Field>
        <Field label="タンク容量（L）">
          <input
            inputMode="decimal"
            value={tankText}
            onChange={(event) => setTankText(event.target.value)}
            placeholder={kind === "bike" ? "例：12" : "例：40"}
            className="num h-12 w-full rounded-xl bg-panel px-3.5 text-xl text-fg shadow-card outline-none focus:ring-2 focus:ring-accent/40"
          />
        </Field>
        <Field label="使用燃料">
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(FUEL_LABEL) as FuelType[]).map((option) => (
              <TapButton
                key={option}
                onClick={() => setFuel(option)}
                aria-pressed={fuel === option}
                className={`h-12 rounded-xl font-semibold ${fuel === option ? "bg-accent text-onaccent" : "bg-panel text-fg2 shadow-card"}`}
              >
                {FUEL_LABEL[option]}
              </TapButton>
            ))}
          </div>
        </Field>
        {isValid && (
          <p className="mt-4 text-center text-[13px] text-muted">
            満タンで約 <b className="num text-[18px] text-accent">{Math.round(kmPerL * tankL)}km</b>{" "}
            走れます
          </p>
        )}
        <TapButton
          type="submit"
          disabled={!isValid}
          className="mt-4 h-14 w-full rounded-2xl bg-accent text-[17px] font-bold text-onaccent"
        >
          {initial ? "保存する" : "登録して選択"}
        </TapButton>
        {initial && (
          <TapButton
            onClick={() => setConfirmingDelete(true)}
            className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl bg-danger/10 text-[15px] font-semibold text-danger-ink"
          >
            <Trash2 size={16} />
            この車両を削除
          </TapButton>
        )}
      </form>
      <ConfirmDialog
        open={confirmingDelete}
        tone="danger"
        title="車両を削除しますか？"
        body={<>「{initial?.name}」を削除します。元に戻せません。</>}
        confirmLabel="削除する"
        onConfirm={() => {
          setConfirmingDelete(false);
          if (initial) onDelete(initial.id);
        }}
        onCancel={() => setConfirmingDelete(false)}
      />
    </div>
  );
}
