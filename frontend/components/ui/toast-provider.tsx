"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

type ToastVariant = "default" | "success" | "error";
type Toast = { id: number; message: string; variant: ToastVariant };
type ToastContextValue = { push: (message: string, variant?: ToastVariant) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

const dot: Record<ToastVariant, string> = {
  default: "bg-lilac",
  success: "bg-[#5be39b]",
  error: "bg-[#ff6b7f]",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const push = useCallback((message: string, variant: ToastVariant = "default") => {
    const id = ++nextId.current;
    // Keep at most three on screen; the newest replaces the oldest.
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-[200] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.variant === "error" ? "alert" : "status"}
            className="pointer-events-auto flex max-w-md animate-[toast-in_320ms_var(--ease-out-soft)] items-center gap-3 rounded-full bg-graphite py-3 pl-4 pr-5 text-sm font-medium text-white shadow-[0_12px_32px_-12px_rgb(35_37_45/0.6)]"
          >
            <span aria-hidden className={`size-2 shrink-0 rounded-full ${dot[toast.variant]}`} />
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
};
