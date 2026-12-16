/**
 * ホーム画面の上部ヘッダー：アプリ名、テーマ切り替え、設定ボタン。
 */
import { Moon, Settings, Sun } from "lucide-react";
import type { Theme } from "@/hooks/useTheme";
import { TapButton } from "../ui/TapButton";

export function HomeHeader({
  theme,
  onToggleTheme,
  onOpenSettings,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 bg-ink/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] max-w-xl items-center gap-2 px-4">
        <div className="flex-1 leading-tight">
          <div className="text-[22px] font-bold tracking-tight">RideFuel</div>
          <div className="text-[12px] font-medium text-muted">出発前の給油チェック</div>
        </div>
        <TapButton
          aria-label={theme === "dark" ? "ライトモードに切替" : "ダークモードに切替"}
          onClick={onToggleTheme}
          className="grid h-11 w-11 place-items-center rounded-full bg-panel shadow-card"
        >
          {theme === "dark" ? (
            <Moon size={19} className="text-fg2" />
          ) : (
            <Sun size={19} className="text-fg2" />
          )}
        </TapButton>
        <TapButton
          aria-label="設定"
          onClick={onOpenSettings}
          className="grid h-11 w-11 place-items-center rounded-full bg-panel shadow-card"
        >
          <Settings size={19} className="text-fg2" />
        </TapButton>
      </div>
    </header>
  );
}
