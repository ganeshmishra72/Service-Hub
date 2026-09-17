import Link from "next/link";
import {
  FiPhone,
  FiMail,
  FiMapPin,
} from "react-icons/fi";
import { FaInstagram, FaFacebookF, FaXTwitter, FaLinkedinIn } from "react-icons/fa6";

const FOOTER_LINKS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Become a provider", href: "/become-a-provider" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Plumbing", href: "/services/plumbing" },
      { label: "Electrical", href: "/services/electrical" },
      { label: "AC Repair", href: "/services/ac-repair" },
      { label: "Home Cleaning", href: "/services/cleaning" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", href: "/help" },
      { label: "Contact us", href: "/contact" },
      { label: "Safety standards", href: "/safety" },
      { label: "Cancellation policy", href: "/cancellation-policy" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of service", href: "/terms" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Refund policy", href: "/refunds" },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "#", icon: FaInstagram },
  { label: "Facebook", href: "#", icon: FaFacebookF },
  { label: "X", href: "#", icon: FaXTwitter },
  { label: "LinkedIn", href: "#", icon: FaLinkedinIn },
];

export default function Footer() {
  return (
    <footer className="border-t border-neutral-100 bg-white dark:border-neutral-900 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-6">
          {/* Brand + contact */}
          <div className="col-span-2 md:col-span-2">
            <Link href="/home" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#B8860B] to-[#E3B341] text-sm font-bold text-white">
                S
              </span>
              <span className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                ServiceHub
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
              Trusted home services, on demand — from quick fixes to full home care.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-500 dark:text-neutral-400">
              <li className="flex items-center gap-2">
                <FiPhone className="h-4 w-4 flex-none" /> +91 88888 00000
              </li>
              <li className="flex items-center gap-2">
                <FiMail className="h-4 w-4 flex-none" /> support@servicehub.in
              </li>
              <li className="flex items-center gap-2">
                <FiMapPin className="h-4 w-4 flex-none" /> Pune, Maharashtra, India
              </li>
            </ul>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {col.title}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-neutral-500 transition hover:text-[#96730B] dark:text-neutral-400 dark:hover:text-[#E3B341]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-neutral-100 pt-6 sm:flex-row dark:border-neutral-900">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            © {new Date().getFullYear()} ServiceHub. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition hover:bg-[#FBF3DE] hover:text-[#96730B] dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-[#B8860B]/15 dark:hover:text-[#E3B341]"
              >
                <Icon className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}