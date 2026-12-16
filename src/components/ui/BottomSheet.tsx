/**
 * 画面の下からせり上がるシート（残量の登録・価格入力・確認ダイアログで使う）。
 */
import { useEffect } from "react";

/** 背景を押すか Esc キーで閉じる。maxHeight はシートの最大の高さ */
export function BottomSheet({
  open,
  onClose,
  children,
  maxHeight = "78dvh",
  zIndex = 50,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxHeight?: string;
  zIndex?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 flex flex-col justify-end bg-black/35 backdrop-blur-[2px]"
      style={{ zIndex }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal
        className="sheet-in mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-panel shadow-[0_-12px_48px_rgba(0,0,0,.18)]"
        style={{ maxHeight }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* 上部の持ち手 */}
        <div className="mx-auto mt-2 h-[5px] w-10 shrink-0 rounded-full bg-subtle/50" />
        {children}
      </div>
    </div>
  );
}
