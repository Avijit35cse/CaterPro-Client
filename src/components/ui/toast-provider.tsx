"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CloseIcon, InfoIcon } from "@/components/ui/icons";

export type ToastTone = "success" | "error" | "info";

export type ToastInput = {
  readonly tone: ToastTone;
  readonly title: string;
  readonly description?: string;
};

type ToastItem = ToastInput & { readonly id: number };

type ToastContextValue = {
  readonly showToast: (toast: ToastInput) => void;
  readonly dismissToast: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
const TOAST_LIFETIME_MS = 6000;

const TONE_STYLES: Record<ToastTone, string> = {
  success: "border-[#F3AE58] bg-[#FCE9D2] text-[#442E13]",
  error: "border-[#DE6F6F] bg-[#FBE7E7] text-[#DE6F6F]",
  info: "border-[#DBD4C2] bg-[#F2EADA] text-[#442E13]",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const dismissToast = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ToastInput) => {
      const id = nextId.current++;
      setToasts((current) => [...current.slice(-3), { ...input, id }]);
      const timer = window.setTimeout(() => dismissToast(id), TOAST_LIFETIME_MS);
      timers.current.set(id, timer);
    },
    [dismissToast],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-3 rounded-[0.875rem] border px-4 py-3 shadow-[0_18px_45px_rgba(68,46,19,0.16)] ${TONE_STYLES[toast.tone]}`}
          >
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-xs leading-5 opacity-90">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 transition-colors hover:bg-black/5"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return context;
}
