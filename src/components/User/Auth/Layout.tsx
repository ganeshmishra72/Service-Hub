"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { FiShield } from "react-icons/fi";

interface AuthLayoutProps {
  children: React.ReactNode;
  /** Large headline shown on the desktop branding panel. */
  headline: string;
  /** Short supporting copy under the headline. */
  supportingText: string;
  /** e.g. "New to Vaultly?" */
  footerPrompt: string;
  /** e.g. "Create an account" */
  footerLinkLabel: string;
  footerLinkHref: string;
}

const dotGrid =
  "radial-gradient(circle, rgba(200,155,60,0.35) 1px, transparent 1px)";

export default function AuthLayout({
  children,
  headline,
  supportingText,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F5F6F1] dark:bg-[#0C1310] transition-colors">
      {/* Header */}
      <header className="relative z-20 border-b border-[#E4E1D6] dark:border-[#1F2B24]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1F5C4E] text-[#F5F6F1] transition-transform duration-300 group-hover:scale-105">
              <FiShield className="h-4 w-4" />
            </span>
            <span className="font-serif text-[1.05rem] tracking-tight text-[#14201A] dark:text-[#E8ECE6]">
             Service Hub 
            </span>
          </Link>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-[#5B6961] dark:text-[#8FA398] sm:inline">
              {footerPrompt}
            </span>
            <Link
              href={footerLinkHref}
              className="rounded-full border border-[#E4E1D6] px-4 py-1.5 text-[#14201A] transition-colors duration-200 hover:border-[#C89B3C] hover:text-[#C89B3C] dark:border-[#1F2B24] dark:text-[#E8ECE6] dark:hover:border-[#C89B3C] dark:hover:text-[#C89B3C]"
            >
              {footerLinkLabel}
            </Link>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-2">
        {/* LEFT: decorative branding panel — desktop/tablet only */}
        <div className="relative hidden overflow-hidden bg-[#0F1C17] lg:flex lg:min-h-[calc(100vh-4rem)] lg:flex-col lg:justify-between">
          {/* dot grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage: dotGrid,
              backgroundSize: "22px 22px",
            }}
          />

          {/* floating orbs */}
          <motion.div
            className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#1F5C4E] blur-3xl"
            style={{ opacity: 0.5 }}
            animate={{ y: [0, 24, 0], x: [0, 12, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="pointer-events-none absolute right-[-6rem] bottom-24 h-96 w-96 rounded-full bg-[#C89B3C] blur-3xl"
            style={{ opacity: 0.18 }}
            animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10 flex flex-1 flex-col justify-center px-14 py-16 xl:px-20">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-md"
            >
              <h1 className="font-serif text-4xl leading-[1.15] text-[#F5F6F1] xl:text-[2.75rem]">
                {headline}
              </h1>
              <p className="mt-5 text-[15px] leading-relaxed text-[#AEC2B7]">
                {supportingText}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="mt-12 flex items-center gap-4 border-t border-white/10 pt-6"
            >
              <div className="flex -space-x-2">
                {["#C89B3C", "#1F5C4E", "#5B6961", "#8FA398"].map((c, i) => (
                  <span
                    key={i}
                    className="h-7 w-7 rounded-full border-2 border-[#0F1C17]"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <p className="text-sm text-[#AEC2B7]">
                Trusted by teams at 12,000+ companies to keep credentials
                out of chat logs and spreadsheets.
              </p>
            </motion.div>
          </div>
        </div>

        {/* RIGHT: form area */}
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-10 sm:px-8 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="w-full max-w-[400px]"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}