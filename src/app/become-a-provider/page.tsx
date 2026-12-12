import InfoPageShell from "@/components/User/InfoPageShell";

export default function BecomeProviderPage() {
  return (
    <InfoPageShell
      eyebrow="Partner With ServiceHub"
      title="Become a Verified Service Provider"
      subtitle="Join ServiceHub as an independent plumbing, electrical, AC repair, carpentry, or home cleaning specialist."
      ctaHref="/signup"
      ctaLabel="Register Your Account"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-[#14201A] dark:text-white">
          Provider Onboarding Workflow
        </h2>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Create your ServiceHub account and verify your email via OTP.</li>
          <li>Complete your service profile, coverage radius, and service categories.</li>
          <li>Upload private KYC documents (Aadhaar, PAN, Identity/Address proof) for Admin verification.</li>
          <li>Go online from the Provider Dashboard to accept nearby job requests and track earnings.</li>
        </ol>
      </section>
    </InfoPageShell>
  );
}
