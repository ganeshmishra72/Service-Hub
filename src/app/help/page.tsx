import InfoPageShell from "@/components/User/InfoPageShell";

export default function HelpPage() {
  return (
    <InfoPageShell
      eyebrow="Help Center"
      title="Frequently Asked Questions"
      subtitle="Answers to common questions about email verification, booking services, tracking providers, and payments."
      ctaHref="/contact"
      ctaLabel="Contact Support"
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#E4E1D6] p-4 dark:border-neutral-800">
          <h2 className="font-semibold text-[#14201A] dark:text-white">
            How do I verify my email address?
          </h2>
          <p className="mt-1 text-xs text-[#5B6961] dark:text-neutral-400">
            Enter the 6-character alphanumeric code sent to your email after signup (letters and
            digits supported), or click &ldquo;Verify Email&rdquo; on the login screen to enter or
            resend your code.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E1D6] p-4 dark:border-neutral-800">
          <h2 className="font-semibold text-[#14201A] dark:text-white">
            How do I save my service address permanently?
          </h2>
          <p className="mt-1 text-xs text-[#5B6961] dark:text-neutral-400">
            Open Select Location, use GPS detection or manual entry, review your street/city/pincode,
            and click &ldquo;Save &amp; Confirm Address&rdquo; so it persists to your account.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E1D6] p-4 dark:border-neutral-800">
          <h2 className="font-semibold text-[#14201A] dark:text-white">
            Where can I view invoices and booking status?
          </h2>
          <p className="mt-1 text-xs text-[#5B6961] dark:text-neutral-400">
            Open My Bookings or your Account Profile after logging in to track live job status and
            download official PDF invoices for completed payments.
          </p>
        </div>
      </div>
    </InfoPageShell>
  );
}
