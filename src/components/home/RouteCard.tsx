/**
 * 「ルート」の欄：出発地と目的地（押すと変更画面）、その下に到着判定。
 * デモルートのときは注意書きも出す。
 */
import { Pencil, TriangleAlert } from "lucide-react";
import type { TripPlan } from "@/lib/fuelPlan";
import { displayPlaceName } from "@/lib/format";
import type { Verdict } from "@/lib/verdict";
import type { Route } from "@/types";
import { VerdictPanel } from "./VerdictPanel";

export function RouteCard({
  origin,
  destination,
  route,
  plan,
  verdict,
  isSearching,
  notice,
  onEdit,
}: {
  origin: string;
  destination: string;
  route: Route | null;
  plan: TripPlan | null;
  verdict: Verdict | null;
  isSearching: boolean;
  notice?: string;
  onEdit: () => void;
}) {
  return (
    <>
      <h2 className="mb-2 mt-6 px-1 text-[13px] font-semibold text-muted">ルート</h2>
      <div className="overflow-hidden rounded-3xl bg-panel shadow-card">
        <button
          onClick={onEdit}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-panel2"
        >
          {/* 出発地（青い丸）と目的地（赤い四角）を縦線でつなぐ */}
          <span className="flex flex-col items-center gap-1 self-stretch py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent/15" />
            <span className="w-0.5 flex-1 rounded bg-line" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-danger ring-4 ring-danger/15" />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[14px] text-muted">
              {displayPlaceName(origin)}
            </span>
            <span className="mt-3 block truncate text-[17px] font-bold">
              {destination || "目的地を入力"}
            </span>
          </span>
          <span className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-accent/10 px-3 text-[13px] font-semibold text-accent">
            <Pencil size={13} />
            変更
          </span>
        </button>

        {verdict && route && plan ? (
          <VerdictPanel verdict={verdict} route={route} plan={plan} />
        ) : (
          <div className="m-2 mt-0 rounded-[20px] bg-panel2 px-4 py-5 text-center text-[14px] text-muted">
            {isSearching ? "ルートを計算中…" : "目的地を入力すると、給油が必要か判定します"}
          </div>
        )}
      </div>
      {notice && (
        <p className="mt-2 flex gap-2 rounded-2xl bg-amber/12 px-3.5 py-2.5 text-[12px] font-medium leading-relaxed text-amber-ink">
          <TriangleAlert size={15} className="mt-0.5 shrink-0" />
          {notice}
        </p>
      )}
    </>
  );
}
