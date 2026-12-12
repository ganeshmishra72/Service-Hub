import Link from "next/link";
import React from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Footer from "@/components/User/Footer";

interface InfoPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  updatedAt?: string;
  ctaHref?: string;
  ctaLabel?: string;
  children: React.ReactNode;
}

export default function InfoPageShell({
  eyebrow,
  title,
  subtitle,
  updatedAt,
  ctaHref = "/home",
  ctaLabel = "Explore ServiceHub",
  children,
}: InfoPageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F1] text-[#14201A] dark:bg-neutral-950 dark:text-neutral-100">
      <header className="border-b border-[#E4E1D6] bg-white/80 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-[#14201A] dark:text-white"
          >
            ServiceHub
          </Link>
          <div className="flex items-center gap-3 text-xs sm:text-sm">
            <Link
              href="/home"
              className="text-[#5B6961] hover:text-[#1F5C4E] dark:text-neutral-400 dark:hover:text-white"
            >
              Browse Services
            </Link>
            <Link
              href="/login"
              className="rounded-xl bg-[#1F5C4E] px-3.5 py-2 font-medium text-[#F5F6F1] transition hover:bg-[#1A4E42]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#5B6961] hover:text-[#14201A] dark:text-neutral-400 dark:hover:text-white"
        >
          <FiArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="rounded-3xl border border-[#E4E1D6] bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-10">
          <span className="inline-block rounded-full border border-[#C89B3C]/40 bg-[#FBF3DE] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C6A1D] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
            {eyebrow}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#14201A] dark:text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5B6961] dark:text-neutral-400 sm:text-base">
            {subtitle}
          </p>
          {updatedAt && (
            <p className="mt-2 text-xs text-neutral-400">Last updated: {updatedAt}</p>
          )}

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#2C3B33] dark:text-neutral-300">
            {children}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E1D6] pt-6 dark:border-neutral-800">
            <p className="text-xs text-[#5B6961] dark:text-neutral-400">
              Need immediate assistance with a booking or household repair?
            </p>
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1F5C4E] px-5 py-2.5 text-xs font-semibold text-[#F5F6F1] transition hover:bg-[#1A4E42]"
            >
              {ctaLabel}
              <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
