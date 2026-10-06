"use client";
import { useRouter } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";

export function FlowHeader({
  title,
  step,
  totalSteps,
  onBack,
}: {
  title: string;
  step: number;
  totalSteps: number;
  onBack?: () => void;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-4">
        <button
          onClick={onBack ?? (() => router.back())}
          aria-label="Go back"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-ink hover:bg-bg transition-colors"
        >
          <FiArrowLeft size={17} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-wide text-ink-muted">
            Step {step} of {totalSteps}
          </p>
          <h1 className="font-display text-lg leading-tight truncate">{title}</h1>
        </div>

        <div className="flex shrink-0 gap-1.5">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${i < step ? "w-6 bg-gold" : "w-1.5 bg-border"}`}
            />
          ))}
        </div>
      </div>
    </header>
  );
}