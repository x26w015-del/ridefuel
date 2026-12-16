/**
 * 画面上部に数秒だけ出るお知らせ。表示・非表示の管理は hooks/useToast.ts で行う。
 */
import { CircleCheck, TriangleAlert } from "lucide-react";
import { TapButton } from "./TapButton";

export type ToastMessage = {
  text: string;
  tone?: "info" | "warn" | "safety"; // warn は注意アイコン、それ以外はチェックアイコン
  action?: { label: string; run: () => void }; // 右側に出すボタン（任意）
};

export function Toast({ message, onClose }: { message: ToastMessage | null; onClose: () => void }) {
  if (!message) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[80] flex justify-center px-4 top-[calc(68px+env(safe-area-inset-top))]"
      role="status"
      aria-live="polite"
    >
      <div className="sheet-in pointer-events-auto flex min-h-14 w-full max-w-md items-center gap-3 rounded-2xl bg-panel py-2 pl-4 pr-2 text-[14px] font-semibold shadow-[0_10px_40px_rgba(15,23,42,.18)]">
        {message.tone === "warn" ? (
          <TriangleAlert size={20} className="shrink-0 text-amber" />
        ) : (
          <CircleCheck size={20} className="shrink-0 text-go" />
        )}
        <span className="flex-1 leading-snug">{message.text}</span>
        {message.action && (
          <TapButton
            onClick={() => {
              message.action!.run();
              onClose();
            }}
            className="h-11 shrink-0 rounded-xl bg-accent px-4 text-onaccent"
          >
            {message.action.label}
          </TapButton>
        )}
      </div>
    </div>
  );
}
