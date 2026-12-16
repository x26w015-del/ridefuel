/**
 * 「給油スタンド」の見出し（燃料が足りないときは「給油が必要です」）と、スタンド一覧。
 */
import type { ComponentProps } from "react";
import { StationList } from "./StationList";

export function StationSection({
  showList,
  showRefuelWarning,
  ...listProps
}: ComponentProps<typeof StationList> & {
  showList: boolean; // ルートが決まっているか
  showRefuelWarning: boolean; // 燃料が足りず、まだスタンドを選んでいない
}) {
  return (
    <>
      {/* id="stations" は、地図アプリを開こうとして燃料が足りないときのスクロール先 */}
      <div id="stations" className="mb-2 mt-6 flex scroll-mt-20 items-center gap-2 px-1">
        <h2 className="flex-1 text-[13px] font-semibold text-muted">給油スタンド</h2>
        {showRefuelWarning && (
          <span className="rounded-full bg-danger/12 px-2.5 py-0.5 text-[12px] font-semibold text-danger-ink">
            給油が必要です
          </span>
        )}
      </div>
      {showList && <StationList {...listProps} />}
    </>
  );
}
