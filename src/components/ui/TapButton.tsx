/**
 * 押したときに少し沈み、端末を軽く振動させるボタン。アプリ内のほとんどのボタンはこれを使う。
 */
import { vibrate } from "@/lib/haptics";

type TapButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  haptic?: number | number[] | false; // 振動の長さ（ミリ秒）。false で振動なし
};

/** 押した手応えのあるボタン（type を指定しなければ "button"。フォーム内で誤って送信しないため） */
export function TapButton({
  className = "",
  onClick,
  children,
  haptic = 10,
  ...rest
}: TapButtonProps) {
  return (
    <button
      {...rest}
      type={rest.type ?? "button"}
      onClick={(event) => {
        if (haptic) vibrate(haptic);
        onClick?.(event);
      }}
      className={`select-none transition duration-150 active:scale-[.97] active:opacity-80 disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}
