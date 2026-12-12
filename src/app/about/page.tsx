import InfoPageShell from "@/components/User/InfoPageShell";

export default function AboutPage() {
  return (
    <InfoPageShell
      eyebrow="About ServiceHub"
      title="Smart, transparent local home services"
      subtitle="ServiceHub connects homeowners with verified local technicians using location-aware matching, AI-assisted issue triage, and tracked service execution."
      ctaHref="/request/select-service"
      ctaLabel="Book a Service"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-[#14201A] dark:text-white">
          Our Mission
        </h2>
        <p>
          Finding dependable home repair help shouldn&apos;t mean guesswork, hidden fees, or
          waiting around without updates. ServiceHub brings structured discovery, KYC-verified
          providers, real-time job tracking, and clear digital invoicing into one workflow.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-[#14201A] dark:text-white">
          How ServiceHub Works
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Browse verified service categories or upload a photo for AI-assisted triage.</li>
          <li>Choose a saved or GPS-detected address to discover professionals in your zone.</li>
          <li>Track arrival and work execution live, pay securely, and download PDF invoices.</li>
        </ul>
      </section>
    </InfoPageShell>
  );
}
