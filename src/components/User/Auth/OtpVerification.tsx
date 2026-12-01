"use client";

import * as React from "react";
import Link from "next/link";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { FiArrowLeft, FiArrowRight, FiAlertCircle, FiCheck, FiLoader, FiMail } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import AuthLayout from "./Layout";
import { resendVerificationEmail, verifyEmail } from "@/service/AuthService";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return email;
  const visible = name.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(name.length - 2, 2))}@${domain}`;
}

interface OtpVerificationProps {
  contact?: string;
}

export default function OtpVerification({ contact }: OtpVerificationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || contact || "";
  const [digits, setDigits] = React.useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = React.useState("That code didn't match. Try again.");
  const [secondsLeft, setSecondsLeft] = React.useState(RESEND_SECONDS);
  const [resending, setResending] = React.useState(false);
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  React.useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  React.useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  function updateDigit(index: number, value: string) {
    if (!/^[0-9]?$/.test(value)) return;
    setStatus("idle");
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    setStatus("idle");
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((char, i) => (next[i] = char));
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  const code = digits.join("");
  const isComplete = code.length === OTP_LENGTH;

  async function handleVerify() {
    if (!isComplete || status === "loading") return;
    if (!email) {
      setErrorMessage("No email address found. Register again to receive a code.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      await verifyEmail({ email, code });
      setStatus("success");
    } catch (error) {
      setErrorMessage(
        axios.isAxiosError(error)
          ? (error.response?.data as { message?: string } | undefined)?.message ||
              "That code didn't match. Try again."
          : "That code didn't match. Try again."
      );
      setStatus("error");
    }
  }

  async function handleResend() {
    if (secondsLeft > 0 || resending) return;
    if (!email) {
      setErrorMessage("No email address found. Register again to receive a code.");
      setStatus("error");
      return;
    }
    setResending(true);
    try {
      await resendVerificationEmail(email);
      setSecondsLeft(RESEND_SECONDS);
      setDigits(Array(OTP_LENGTH).fill(""));
      setStatus("idle");
      inputRefs.current[0]?.focus();
    } catch (error) {
      setErrorMessage(
        axios.isAxiosError(error)
          ? (error.response?.data as { message?: string } | undefined)?.message ||
              "Could not resend the code. Try again."
          : "Could not resend the code. Try again."
      );
      setStatus("error");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout
      headline="One more step to a locked vault."
      supportingText="We use a short-lived code instead of email links so a forwarded message can never grant access."
      footerPrompt="Wrong account?"
      footerLinkLabel="Sign in again"
      footerLinkHref="/login"
    >
      <Link
        href="/login"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[#5B6961] transition-colors hover:text-[#14201A] dark:text-[#8FA398] dark:hover:text-[#E8ECE6]"
      >
        <FiArrowLeft className="h-3.5 w-3.5" />
        Back
      </Link>

      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
          Check your email
        </h2>
        <p className="flex items-center gap-1.5 text-sm text-[#5B6961] dark:text-[#8FA398]">
          <FiMail className="h-4 w-4" />
          We sent a 6-digit code to {maskEmail(email || "your email")}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8 flex flex-col items-center gap-4 py-6 text-center"
          >
            <motion.span
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1F5C4E]/10 text-[#1F5C4E]"
            >
              <FiCheck className="h-6 w-6" />
            </motion.span>
            <div>
              <p className="font-medium text-[#14201A] dark:text-[#E8ECE6]">Verified</p>
              <p className="mt-1 text-sm text-[#5B6961] dark:text-[#8FA398]">
                Your identity has been confirmed.
              </p>
            </div>
            <Button
              onClick={() => router.replace("/login")}
              className="mt-2 h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42]"
            >
              <span className="flex items-center justify-center gap-2">
                Continue to sign in
                <FiArrowRight className="h-4 w-4" />
              </span>
            </Button>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0 }} className="mt-8">
            <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
              {digits.map((digit, index) => (
                <motion.input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    borderColor:
                      status === "error"
                        ? "#C0533B"
                        : digit
                          ? "#1F5C4E"
                          : "#E4E1D6",
                  }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  whileFocus={{ scale: 1.05 }}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => updateDigit(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  aria-label={`Digit ${index + 1}`}
                  className="h-12 w-11 rounded-xl border bg-white text-center text-lg font-medium text-[#14201A] outline-none transition-shadow duration-150 focus:ring-2 focus:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] sm:h-14 sm:w-12"
                />
              ))}
            </div>

            <AnimatePresence>
              {status === "error" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 flex items-start gap-2 overflow-hidden rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
                >
                  <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="mt-6">
              <Button
                type="button"
                onClick={handleVerify}
                disabled={!isComplete || status === "loading"}
                className="h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42] disabled:opacity-50"
              >
                {status === "loading" ? (
                  <span className="flex items-center gap-2">
                    <FiLoader className="h-4 w-4 animate-spin" />
                    Verifying…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Verify code
                    <FiArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </motion.div>

            <div className="mt-5 text-center text-sm text-[#5B6961] dark:text-[#8FA398]">
              {secondsLeft > 0 ? (
                <span>Resend code in {secondsLeft}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="font-medium text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]"
                >
                  Resend code
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}