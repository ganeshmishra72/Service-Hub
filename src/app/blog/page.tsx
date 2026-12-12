import InfoPageShell from "@/components/User/InfoPageShell";

export default function BlogPage() {
  return (
    <InfoPageShell
      eyebrow="ServiceHub Journal"
      title="Home Care Guides & Platform Updates"
      subtitle="Practical checklists for preventive plumbing, electrical safety, AC servicing, and using AI photo diagnosis."
      ctaHref="/request/describe-problem"
      ctaLabel="Try AI Problem Diagnosis"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-[#E4E1D6] bg-[#F5F6F1]/50 p-5 dark:border-neutral-800 dark:bg-neutral-800/40">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1F5C4E] dark:text-[#C89B3C]">
            Preventive Care
          </p>
          <h2 className="mt-1 font-serif text-lg font-semibold text-[#14201A] dark:text-white">
            Early signs of concealed pipe leaks
          </h2>
          <p className="mt-2 text-xs text-[#5B6961] dark:text-neutral-400">
            Learn how damp patches, pressure drops, and meter checks help you catch leaks before
            wall damage spreads.
          </p>
        </article>
        <article className="rounded-2xl border border-[#E4E1D6] bg-[#F5F6F1]/50 p-5 dark:border-neutral-800 dark:bg-neutral-800/40">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1F5C4E] dark:text-[#C89B3C]">
            Electrical Safety
          </p>
          <h2 className="mt-1 font-serif text-lg font-semibold text-[#14201A] dark:text-white">
            When a warm wall switch needs inspection
          </h2>
          <p className="mt-2 text-xs text-[#5B6961] dark:text-neutral-400">
            Recognize loose terminal warnings early and schedule a verified electrician before
            circuit trips escalate.
          </p>
        </article>
      </div>
    </InfoPageShell>
  );
}
