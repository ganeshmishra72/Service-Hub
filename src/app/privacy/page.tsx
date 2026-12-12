import InfoPageShell from "@/components/User/InfoPageShell";

export default function PrivacyPage() {
  return (
    <InfoPageShell
      eyebrow="Legal"
      title="Privacy Policy"
      subtitle="How ServiceHub collects, secures, and protects your profile, address, KYC, and payment information."
      updatedAt="2026"
      ctaHref="/terms"
      ctaLabel="View Terms of Service"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          1. Information We Collect
        </h2>
        <p>
          We store account identity details (name, verified email, phone number), saved service
          addresses and GPS coordinates submitted with your consent, booking records, and
          diagnostic photos submitted during AI assistance.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          2. Security & Private KYC Document Storage
        </h2>
        <p>
          Authentication uses Keycloak OIDC/JWT access control. Sensitive provider KYC documents
          are uploaded exclusively through backend-authenticated endpoints into private object
          storage and accessed only via short-lived authorized links.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-semibold text-[#14201A] dark:text-white">
          3. Data Control & Support
        </h2>
        <p>
          You can review and update your saved profile and addresses at any time from your Account
          Profile or contact support to request account updates or removal.
        </p>
      </section>
    </InfoPageShell>
  );
}
