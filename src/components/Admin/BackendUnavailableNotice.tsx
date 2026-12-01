"use client";

import { FiAlertCircle } from "react-icons/fi";

/** Honest unavailable state for admin screens with no backend endpoint. */
export default function BackendUnavailableNotice({ feature }: { feature: string }) {
  return (
    <div
      role="note"
      className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
    >
      <p className="font-bold flex items-center gap-1.5">
        <FiAlertCircle className="h-3.5 w-3.5" /> {feature} unavailable
      </p>
      <p className="mt-1">
        The backend exposes no endpoint for this yet, so the data below is illustrative demo
        content — not live records. Wiring it up requires new backend API work.
      </p>
    </div>
  );
}
