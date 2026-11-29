"use client";

import { useTransition } from "react";
import { markNotificationRead } from "@/lib/data/actions";

export function MarkReadButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button className="shrink-0 text-xs text-muted underline" disabled={pending} onClick={() => start(async () => void (await markNotificationRead(id)))}>
      Já vi
    </button>
  );
}
