/**
 * 設定画面（全画面）：テーマ、タップ時のバイブ、Google の API キー、保存データの削除。
 */
import { useEffect, useState } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import type { AppSettings, ThemePreference } from "@/hooks/useSettings";
import type { Theme } from "@/hooks/useTheme";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { SubPageHeader } from "../ui/SubPageHeader";
import { TapButton } from "../ui/TapButton";
import { SegmentedControl, SettingsGroup, SettingsRow, SettingsSwitch } from "./SettingsControls";

const THEME_OPTIONS: [ThemePreference, string][] = [
  ["light", "ライト"],
  ["dark", "ダーク"],
  ["system", "端末"],
];

/** 削除できる保存データの種類 */
type ClearableData = "memo" | "history";

export function SettingsScreen({
  open,
  onClose,
  theme,
  onToggleTheme,
  settings,
  updateSettings,
  counts,
  onClearData,
}: {
  open: boolean;
  onClose: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => void;
  counts: Record<ClearableData, number>; // 保存されている件数
  onClearData: (kind: ClearableData) => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-ink">
      <SubPageHeader title="設定" onBack={onClose} theme={theme} onToggleTheme={onToggleTheme} />
      <main className="mx-auto max-w-xl pt-[calc(64px+env(safe-area-inset-top))]">
        <SettingsList
          settings={settings}
          updateSettings={updateSettings}
          counts={counts}
          onClearData={onClearData}
        />
      </main>
    </div>
  );
}

/** 設定の一覧 */
function SettingsList({
  settings,
  updateSettings,
  counts,
  onClearData,
}: {
  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => void;
  counts: Record<ClearableData, number>;
  onClearData: (kind: ClearableData) => void;
}) {
  const [keyInput, setKeyInput] = useState(settings.googleKey);
  const [showKey, setShowKey] = useState(false);
  const [keyFormOpen, setKeyFormOpen] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState<ClearableData | null>(null);
  const [confirmingKeyDelete, setConfirmingKeyDelete] = useState(false);
  useEffect(() => {
    setKeyInput(settings.googleKey);
  }, [settings.googleKey]);
  const keyChanged = keyInput.trim() !== settings.googleKey;
  const CLEARABLE = {
    memo: ["価格メモ", counts.memo],
    history: ["検索履歴", counts.history],
  } as const;

  return (
    <div className="px-4 pb-8 pt-3">
      <SettingsGroup title="表示">
        <SettingsRow label="テーマ">
          <SegmentedControl
            value={settings.theme}
            options={THEME_OPTIONS}
            onChange={(value) => updateSettings({ theme: value })}
          />
        </SettingsRow>
        <SettingsSwitch
          label="タップ時のバイブ"
          on={settings.vibrate}
          onClick={() => updateSettings({ vibrate: !settings.vibrate })}
        />
      </SettingsGroup>

      <SettingsGroup title="データの取得元">
        <button
          onClick={() => setKeyFormOpen(!keyFormOpen)}
          aria-expanded={keyFormOpen}
          className="flex min-h-[56px] w-full items-center gap-3 px-4 text-left"
        >
          <span className="flex-1 text-[16px]">Google APIキー</span>
          <span
            className={`text-[14px] ${settings.googleKey ? "font-semibold text-go-ink" : "text-muted"}`}
          >
            {settings.googleKey ? "保存済み" : "未設定"}
          </span>
          <ChevronDown
            size={18}
            className={`text-muted transition-transform ${keyFormOpen ? "rotate-180" : ""}`}
          />
        </button>
        {keyFormOpen && (
          <div className="border-t border-line px-4 pb-4 pt-3">
            <p className="text-[12px] leading-relaxed text-muted">
              任意。Routes・Places (New) を有効にしたキーで、Google
              のルートとスタンド情報（価格があれば価格も）を使います。未設定でも OpenStreetMap
              で動きます。キーはこの端末にだけ保存されます。
            </p>
            <div className="mt-2 flex gap-2">
              <input
                value={keyInput}
                onChange={(event) => setKeyInput(event.target.value)}
                type={showKey ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                placeholder="APIキー（AIza…）"
                aria-label="APIキー"
                className="h-12 min-w-0 flex-1 rounded-xl bg-well px-3 text-base text-fg outline-none focus:ring-2 focus:ring-accent/40"
              />
              <TapButton
                aria-label={showKey ? "キーを隠す" : "キーを表示"}
                onClick={() => setShowKey(!showKey)}
                className="grid h-12 w-12 place-items-center rounded-xl bg-panel2"
              >
                {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </TapButton>
            </div>
            <div className="mt-2 grid grid-cols-[auto_1fr] gap-2">
              <TapButton
                disabled={!settings.googleKey}
                onClick={() => setConfirmingKeyDelete(true)}
                className="h-12 rounded-xl bg-danger/10 px-4 text-sm font-semibold text-danger-ink"
              >
                削除
              </TapButton>
              <TapButton
                disabled={!keyChanged || !keyInput.trim()}
                haptic={20}
                onClick={() => updateSettings({ googleKey: keyInput.trim() })}
                className="h-12 rounded-xl bg-accent font-bold text-onaccent"
              >
                保存
              </TapButton>
            </div>
          </div>
        )}
      </SettingsGroup>

      <SettingsGroup title="データ">
        {(Object.keys(CLEARABLE) as ClearableData[]).map((kind) => (
          <SettingsRow
            key={kind}
            label={
              <>
                {CLEARABLE[kind][0]}
                <span className="num ml-2 text-[13px] text-muted">{CLEARABLE[kind][1]}件</span>
              </>
            }
          >
            <TapButton
              disabled={!CLEARABLE[kind][1]}
              onClick={() => setConfirmingClear(kind)}
              className="h-9 rounded-full bg-danger/10 px-3.5 text-[13px] font-semibold text-danger-ink"
            >
              削除
            </TapButton>
          </SettingsRow>
        ))}
      </SettingsGroup>

      <p className="px-4 pt-4 text-[11px] leading-relaxed text-subtle">
        ルート・スタンド：© OpenStreetMap contributors（Nominatim / OSRM / Overpass
        API）。価格が取れない店は全国平均の参考価格で計算します。ナビは Googleマップ /
        Appleマップで行います。
      </p>

      <ConfirmDialog
        open={!!confirmingClear}
        tone="danger"
        title={confirmingClear ? `${CLEARABLE[confirmingClear][0]}をすべて削除しますか？` : ""}
        body={confirmingClear && <>{CLEARABLE[confirmingClear][1]}件が削除され、元に戻せません。</>}
        confirmLabel="すべて削除"
        onConfirm={() => {
          if (confirmingClear) onClearData(confirmingClear);
          setConfirmingClear(null);
        }}
        onCancel={() => setConfirmingClear(null)}
      />
      <ConfirmDialog
        open={confirmingKeyDelete}
        tone="danger"
        title="APIキーを削除しますか？"
        body="Google の利用をやめ、OpenStreetMap に戻ります。"
        confirmLabel="削除する"
        onConfirm={() => {
          updateSettings({ googleKey: "" });
          setKeyInput("");
          setConfirmingKeyDelete(false);
        }}
        onCancel={() => setConfirmingKeyDelete(false)}
      />
    </div>
  );
}
