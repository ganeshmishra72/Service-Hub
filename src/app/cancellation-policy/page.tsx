import InfoPageShell from "@/components/User/InfoPageShell";

export default function CancellationPolicyPage() {
  return (
    <InfoPageShell
      eyebrow="Booking Policy"
      title="Cancellation & Rescheduling Policy"
      subtitle="Understand when you can cancel or reschedule a ServiceHub booking cleanly."
      updatedAt="2026"
      ctaHref="/refunds"
      ctaLabel="View Refund Policy"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          1. Before Provider Dispatch
        </h2>
        <p>
          Bookings in <strong>REQUESTED</strong> or <strong>ACCEPTED</strong> status before the
          provider begins travel can be cancelled directly from your booking details page with no
          cancellation penalty.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          2. En Route &amp; In-Progress Bookings
        </h2>
        <p>
          Once a professional is en route or work has started, please coordinate via chat/support
          for eligible adjustments or partial refunds under our{" "}
          <a href="/refunds" className="font-semibold text-[#1F5C4E] underline">
            Refund Policy
          </a>
          .
        </p>
      </section>
    </InfoPageShell>
  );
}
