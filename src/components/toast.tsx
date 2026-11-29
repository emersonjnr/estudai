"use client";

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";

const ToastContext = createContext<(msg: string) => void>(() => {});

/** Aviso curto no rodapé (substitui alert(), como no protótipo). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((m: string) => {
    if (!m) return;
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2800);
  }, []);
  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`fixed inset-x-0 bottom-24 z-20 mx-auto w-fit max-w-[90vw] rounded-xl bg-[var(--text)] px-4 py-3 font-semibold text-[var(--paper)] shadow-lg transition ${msg ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        {msg}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  return use(ToastContext);
}
