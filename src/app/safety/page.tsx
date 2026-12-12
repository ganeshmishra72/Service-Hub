import InfoPageShell from "@/components/User/InfoPageShell";

export default function SafetyPage() {
  return (
    <InfoPageShell
      eyebrow="Safety Standards"
      title="How ServiceHub Keeps Every Visit Safe"
      subtitle="From KYC identity verification to live arrival tracking and audit logging, safety is built into every booking."
      ctaHref="/become-a-provider"
      ctaLabel="Provider Standards"
    >
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Identity &amp; KYC Verification:</strong> Service professionals submit government
          identity and address proof into private storage for Admin approval before taking jobs.
        </li>
        <li>
          <strong>Role-Based &amp; JWT Security:</strong> Customer addresses, contact details, and
          tracking coordinates are restricted strictly to the assigned booking lifecycle.
        </li>
        <li>
          <strong>Transparent Tracking &amp; Moderation:</strong> Real-time status transitions and
          verified customer reviews protect service quality.
        </li>
      </ul>
    </InfoPageShell>
  );
}
