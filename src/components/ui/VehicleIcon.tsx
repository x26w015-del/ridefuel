/**
 * バイク / 車のシルエットのアイコン（色は文字色 currentColor に合わせる）。
 */
import type { VehicleKind } from "@/types";

export function VehicleIcon({ kind, className = "" }: { kind: VehicleKind; className?: string }) {
  return kind === "bike" ? (
    <svg viewBox="0 0 120 64" className={className} aria-hidden>
      <circle cx="24" cy="44" r="16" fill="none" stroke="currentColor" strokeWidth="6" />
      <circle cx="96" cy="44" r="16" fill="none" stroke="currentColor" strokeWidth="6" />
      <path d="M24 44 L46 26 H70 L80 36 H60 L50 44 Z" fill="currentColor" />
      <path d="M46 24 Q54 14 70 16 L76 24 Z" fill="currentColor" />
      <path
        d="M78 18 L96 44 M78 18 L88 12 H96"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M34 22 H50" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 120 64" className={className} aria-hidden>
      <path
        d="M8 42 V34 Q10 28 20 26 L36 24 L50 12 Q56 9 66 9 H82 Q90 9 96 16 L104 24 Q114 26 114 34 V42 Z"
        fill="currentColor"
      />
      <path
        d="M54 15 H66 V24 H44 Z M70 15 H82 Q88 15 92 22 L92 24 H70 Z"
        fill="var(--c-panel)"
        opacity=".75"
      />
      <circle cx="30" cy="44" r="11" fill="var(--c-panel)" stroke="currentColor" strokeWidth="5" />
      <circle cx="92" cy="44" r="11" fill="var(--c-panel)" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}
