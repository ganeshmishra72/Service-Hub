"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { FiMail, FiArrowLeft, FiArrowRight, FiAlertCircle, FiLoader, FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./Layout";
import { forgotPassword } from "@/service/AuthService";

export default function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setError(null);

    if (!email) {
      setError("Enter the email address on your account.");
      return;
    }

    setStatus("loading");
    try {
      await forgotPassword(email);
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error");
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(message || "Failed to send reset instructions. Please verify your email.");
    }
  }

  return (
    <AuthLayout
      headline="Locked out happens. Losing your data shouldn't."
      supportingText="Reset links expire in 15 minutes and only ever go to the verified email on your account."
      footerPrompt="Remembered your password?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
    >
      <Link
        href="/login"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[#5B6961] transition-colors hover:text-[#14201A] dark:text-[#8FA398] dark:hover:text-[#E8ECE6]"
      >
        <FiArrowLeft className="h-3.5 w-3.5" />
        Back to sign in
      </Link>

      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4 py-6 text-center"
          >
            <motion.span
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1F5C4E]/10 text-[#1F5C4E]"
            >
              <FiCheckCircle className="h-6 w-6" />
            </motion.span>
            <div>
              <p className="font-medium text-[#14201A] dark:text-[#E8ECE6]">
                Check your inbox
              </p>
              <p className="mt-1 max-w-[280px] text-sm text-[#5B6961] dark:text-[#8FA398]">
                We sent a reset link to <span className="text-[#14201A] dark:text-[#E8ECE6]">{email}</span>. It expires in 15 minutes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-1 text-sm font-medium text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]"
            >
              Use a different email
            </button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
                Forgot your password?
              </h2>
              <p className="text-sm text-[#5B6961] dark:text-[#8FA398]">
                We&apos;ll email you a link to reset it.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                className="space-y-1.5"
              >
                <Label htmlFor="email" className="text-[#14201A] dark:text-[#E8ECE6]">
                  Email address
                </Label>
                <div className="relative">
                  <FiMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={!!error}
                    className="h-11 rounded-xl border-[#E4E1D6] bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6]"
                  />
                </div>
              </motion.div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-start gap-2 overflow-hidden rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
                  >
                    <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                <Button
                  type="submit"
                  disabled={status === "loading"}
                  className="h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42] disabled:opacity-70"
                >
                  {status === "loading" ? (
                    <span className="flex items-center gap-2">
                      <FiLoader className="h-4 w-4 animate-spin" />
                      Sending link…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Send reset link
                      <FiArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}