/**
 * スタンドの価格（円/L）を入力するシート：±1円ボタン、よくある価格のボタン、テンキー。
 */
import { useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { BottomSheet } from "../ui/BottomSheet";
import { TapButton } from "../ui/TapButton";

/** テンキーの並び（"-5" は5円下げる、"del" は1文字消す） */
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "-5", "0", "del"];
/** 受け付ける価格の範囲（円/L） */
const MIN_PRICE = 100,
  MAX_PRICE = 300;

/** initialPrice は今の価格（不明なら null）、estimate は参考価格（ボタンの基準になる） */
export function PriceKeypad({
  open,
  title,
  initialPrice,
  estimate,
  onSave,
  onDelete,
  onClose,
}: {
  open: boolean;
  title: string;
  initialPrice: number | null;
  estimate: number;
  onSave: (price: number) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [input, setInput] = useState(String(initialPrice ?? estimate));
  // 開いた直後は、最初の数字キーで入力を置き換える（電卓と同じ動き）
  const [replaceOnNextKey, setReplaceOnNextKey] = useState(true);
  useEffect(() => {
    if (open) {
      setInput(String(Math.round(initialPrice ?? estimate)));
      setReplaceOnNextKey(true);
    }
  }, [open, initialPrice, estimate]);

  const price = Number(input) || 0;
  const isValid = price >= MIN_PRICE && price <= MAX_PRICE;
  /** 参考価格の前後（-4, -2, ±0, +2, +4 円）をワンタップで選べるようにする */
  const quickPrices = [-4, -2, 0, 2, 4].map((offset) => Math.round(estimate) + offset);

  const adjust = (yen: number) => {
    setInput(String(Math.max(0, price + yen)));
    setReplaceOnNextKey(false);
  };
  const pressKey = (key: string) => {
    if (key === "del") {
      setInput(input.slice(0, -1));
      setReplaceOnNextKey(false);
      return;
    }
    setInput(replaceOnNextKey ? key : (input + key).slice(0, 3)); // 3桁まで
    setReplaceOnNextKey(false);
  };

  return (
    <BottomSheet open={open} onClose={onClose} zIndex={75} maxHeight="92dvh">
      <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <div className="truncate pt-1 text-center text-[15px] font-semibold text-fg2">{title}</div>
        <div className="mt-1 flex items-center justify-center gap-3">
          <TapButton
            aria-label="1円下げる"
            onClick={() => adjust(-1)}
            className="h-14 w-14 rounded-full bg-panel2 text-3xl font-medium"
          >
            −
          </TapButton>
          <div className="w-40 text-center">
            <span
              className={`num text-[64px] font-bold leading-none ${isValid ? "text-fg" : "text-danger-ink"}`}
            >
              {input || "0"}
            </span>
            <span className="ml-1 text-lg text-muted">円/L</span>
          </div>
          <TapButton
            aria-label="1円上げる"
            onClick={() => adjust(1)}
            className="h-14 w-14 rounded-full bg-panel2 text-3xl font-medium"
          >
            ＋
          </TapButton>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-1 rounded-2xl bg-well p-1">
          {quickPrices.map((quickPrice) => (
            <TapButton
              key={quickPrice}
              onClick={() => {
                setInput(String(quickPrice));
                setReplaceOnNextKey(false);
              }}
              className={`num h-11 rounded-xl text-[17px] font-semibold ${quickPrice === price ? "bg-panel text-fg shadow-card" : "text-muted"}`}
            >
              {quickPrice}
            </TapButton>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {KEYS.map((key) => (
            <TapButton
              key={key}
              aria-label={key === "del" ? "1文字消す" : key === "-5" ? "5円下げる" : key}
              onClick={() => (key === "-5" ? adjust(-5) : pressKey(key))}
              className="num grid h-14 place-items-center rounded-2xl bg-panel2 text-[26px] font-medium"
            >
              {key === "del" ? (
                <Delete size={24} />
              ) : key === "-5" ? (
                <span className="text-lg">−5円</span>
              ) : (
                key
              )}
            </TapButton>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
          {onDelete ? (
            <TapButton
              onClick={() => {
                onDelete();
                onClose();
              }}
              className="h-14 rounded-2xl bg-panel2 px-4 text-[14px] font-semibold text-danger-ink"
            >
              メモ削除
            </TapButton>
          ) : (
            <span />
          )}
          <TapButton
            disabled={!isValid}
            haptic={25}
            onClick={() => {
              onSave(price);
              onClose();
            }}
            className="h-14 rounded-2xl bg-accent text-[17px] font-bold text-onaccent"
          >
            この価格で保存
          </TapButton>
        </div>
      </div>
    </BottomSheet>
  );
}
