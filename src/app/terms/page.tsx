import InfoPageShell from "@/components/User/InfoPageShell";

export default function TermsPage() {
  return (
    <InfoPageShell
      eyebrow="Legal"
      title="Terms of Service"
      subtitle="Clear rules governing customer bookings, provider conduct, payments, and platform usage on ServiceHub."
      updatedAt="2026"
      ctaHref="/privacy"
      ctaLabel="Read Privacy Policy"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          1. Platform Role & Accounts
        </h2>
        <p>
          ServiceHub connects customers requesting household maintenance services with independent
          verified service professionals. Users must provide accurate account, email verification,
          and address details and keep credentials confidential.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          2. Bookings, Pricing & Payments
        </h2>
        <p>
          Service prices are displayed prior to confirmation. Digital payments are verified on our
          payment service before generating an official receipt/invoice. AI photo diagnoses are
          advisory recommendations and require explicit user confirmation before creating a booking.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          3. Provider Verification & Acceptable Use
        </h2>
        <p>
          Providers must complete identity/KYC verification prior to accepting live customer jobs.
          Accounts involved in fraud, unauthorized access, or policy violations may be suspended.
        </p>
      </section>
    </InfoPageShell>
  );
}
