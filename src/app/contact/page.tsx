import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import InfoPageShell from "@/components/User/InfoPageShell";

export default function ContactPage() {
  return (
    <InfoPageShell
      eyebrow="Contact Support"
      title="Reach the ServiceHub Support Desk"
      subtitle="Have a question about an active booking, refund, verification, or account change? Reach us directly using the channels below."
      ctaHref="/help"
      ctaLabel="Visit Help Center"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E1D6] p-4 dark:border-neutral-800">
          <FiMail className="mb-2 h-4 w-4 text-[#1F5C4E] dark:text-[#C89B3C]" />
          <p className="font-semibold text-[#14201A] dark:text-white">Email Support</p>
          <p className="mt-1 text-xs text-[#5B6961] dark:text-neutral-400">
            support@servicehub.in
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E1D6] p-4 dark:border-neutral-800">
          <FiPhone className="mb-2 h-4 w-4 text-[#1F5C4E] dark:text-[#C89B3C]" />
          <p className="font-semibold text-[#14201A] dark:text-white">Support Hours</p>
          <p className="mt-1 text-xs text-[#5B6961] dark:text-neutral-400">
            Mon–Sun • 08:00 – 21:00 IST
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E1D6] p-4 dark:border-neutral-800">
          <FiMapPin className="mb-2 h-4 w-4 text-[#1F5C4E] dark:text-[#C89B3C]" />
          <p className="font-semibold text-[#14201A] dark:text-white">Operations Base</p>
          <p className="mt-1 text-xs text-[#5B6961] dark:text-neutral-400">
            Pune, Maharashtra, India
          </p>
        </div>
      </div>
    </InfoPageShell>
  );
}
