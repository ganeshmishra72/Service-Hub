import InfoPageShell from "@/components/User/InfoPageShell";

export default function RefundsPage() {
  return (
    <InfoPageShell
      eyebrow="Legal & Billing"
      title="Refund Policy"
      subtitle="Eligibility and timelines for full or partial refunds on verified ServiceHub payments."
      updatedAt="2026"
      ctaHref="/cancellation-policy"
      ctaLabel="Cancellation Policy"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          1. Eligible Refund Cases
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Booking cancelled within the permitted free-cancellation window.</li>
          <li>Assigned professional is unavailable or fails to arrive without rescheduling.</li>
          <li>Verified duplicate payment capture or billing discrepancy.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          2. Processing & Tracking
        </h2>
        <p>
          Approved refunds are processed back to the original Razorpay payment instrument and
          tracked under your booking payment history with full admin audit trail visibility.
        </p>
      </section>
    </InfoPageShell>
  );
}
