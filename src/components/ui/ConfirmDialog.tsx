/**
 * 削除など、取り消せない操作の前に出す確認ダイアログ。
 */
import { BottomSheet } from "./BottomSheet";
import { TapButton } from "./TapButton";

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  tone = "accent",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body?: React.ReactNode;
  confirmLabel: string;
  tone?: "accent" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const confirmColor = tone === "danger" ? "bg-danger" : "bg-accent";
  return (
    <BottomSheet open={open} onClose={onCancel} zIndex={70}>
      <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <h2 className="text-[19px] font-bold">{title}</h2>
        {body && <div className="mt-1.5 text-[15px] leading-relaxed text-muted">{body}</div>}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <TapButton
            onClick={onCancel}
            className="h-14 rounded-2xl bg-panel2 text-[16px] font-semibold"
          >
            キャンセル
          </TapButton>
          <TapButton
            onClick={onConfirm}
            haptic={25}
            className={`h-14 rounded-2xl text-[16px] font-bold text-onaccent ${confirmColor}`}
          >
            {confirmLabel}
          </TapButton>
        </div>
      </div>
    </BottomSheet>
  );
}
