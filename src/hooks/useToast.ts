/**
 * 画面上部に数秒だけ出るお知らせ（トースト）。
 */
import { useCallback, useState } from "react";
import type { ToastMessage } from "@/components/ui/Toast";

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  /** お知らせを出し、durationMs 後に消す（その間に別のお知らせが出ていたら消さない） */
  const showToast = useCallback((message: ToastMessage, durationMs = 3200) => {
    setToast(message);
    setTimeout(() => setToast((current) => (current === message ? null : current)), durationMs);
  }, []);

  const hideToast = useCallback(() => setToast(null), []);

  return { toast, showToast, hideToast };
}
