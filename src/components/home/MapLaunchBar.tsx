/**
 * 画面下に固定した「Googleマップでルートを開く」バー。
 * ボタンの上に「出発地 › スタンド › 目的地」を表示する。
 */
import { ChevronRight, Fuel, Navigation } from "lucide-react";
import { displayPlaceName } from "@/lib/format";
import type { Station } from "@/types";
import { TapButton } from "../ui/TapButton";

export function MapLaunchBar({
  origin,
  destination,
  stop,
  enabled,
  showAppleMaps,
  appleMapsToStationOnly,
  onOpenGoogleMaps,
  onOpenAppleMaps,
}: {
  origin: string;
  destination: string;
  stop: Station | null;
  enabled: boolean; // ルートが決まっているか
  showAppleMaps: boolean; // Apple 端末なら Appleマップのボタンも出す
  appleMapsToStationOnly: boolean; // 古い iOS で、Appleマップにはスタンドまでしか渡せない
  onOpenGoogleMaps: () => void;
  onOpenAppleMaps: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 bg-glass pb-[max(.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-float backdrop-blur-xl">
      <div className="mx-auto max-w-xl px-4">
        <div className="mb-2 flex items-center justify-center gap-1.5 text-[12px] text-muted">
          <span className="max-w-[30%] truncate">{displayPlaceName(origin)}</span>
          <ChevronRight size={12} className="shrink-0 text-subtle" />
          {stop ? (
            <span className="flex min-w-0 items-center gap-1 font-semibold text-accent">
              <Fuel size={12} className="shrink-0" />
              <span className="truncate">{stop.name}</span>
            </span>
          ) : (
            <span className="shrink-0">給油なし</span>
          )}
          <ChevronRight size={12} className="shrink-0 text-subtle" />
          <span className="max-w-[30%] truncate">{destination}</span>
        </div>
        <div className={`grid gap-2 ${showAppleMaps ? "grid-cols-[1fr_96px]" : "grid-cols-1"}`}>
          <TapButton
            haptic={20}
            disabled={!enabled}
            onClick={onOpenGoogleMaps}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-accent text-[16px] font-bold text-onaccent shadow-[0_8px_20px_-6px_var(--c-accent)]"
          >
            <Navigation size={18} className="fill-current" />
            Googleマップでルートを開く
          </TapButton>
          {showAppleMaps && (
            <TapButton
              haptic={20}
              disabled={!enabled}
              onClick={onOpenAppleMaps}
              className="flex h-14 flex-col items-center justify-center rounded-2xl bg-panel text-[14px] font-semibold leading-tight shadow-card"
            >
              Appleマップ
              <span className="text-[10px] font-medium text-muted">
                {appleMapsToStationOnly && stop ? "スタンドまで" : "で開く"}
              </span>
            </TapButton>
          )}
        </div>
      </div>
    </div>
  );
}
