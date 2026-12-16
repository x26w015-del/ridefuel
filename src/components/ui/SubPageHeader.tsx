/**
 * サブ画面（設定）の上部ヘッダー：左上に「戻る」、タイトル、右にテーマ切り替え。
 */
import { ChevronLeft, Moon, Sun } from "lucide-react";
import type { Theme } from "@/hooks/useTheme";
import { TapButton } from "./TapButton";

export function SubPageHeader({
  title,
  onBack,
  theme,
  onToggleTheme,
}: {
  title: string;
  onBack: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-ink/80 backdrop-blur-xl">
      <div
        className="mx-auto flex h-[60px] max-w-xl items-center gap-1.5 px-2 pt-[env(safe-area-inset-top)]"
        style={{ boxSizing: "content-box" }}
      >
        <TapButton
          aria-label="戻る"
          onClick={onBack}
          className="flex h-12 items-center gap-0.5 rounded-full pl-1 pr-3 text-[17px] text-accent"
        >
          <ChevronLeft size={28} />
          戻る
        </TapButton>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate text-[17px] font-semibold">{title}</h1>
        </div>
        <TapButton
          aria-label={theme === "dark" ? "ライトモードに切替" : "ダークモードに切替"}
          title="ライト／ダーク切替"
          onClick={onToggleTheme}
          className="grid h-11 w-11 place-items-center rounded-full bg-panel shadow-card"
        >
          {theme === "dark" ? (
            <Moon size={19} className="text-fg2" />
          ) : (
            <Sun size={19} className="text-fg2" />
          )}
        </TapButton>
      </div>
    </header>
  );
}
