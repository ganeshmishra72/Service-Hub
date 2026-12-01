"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiAlertCircle,
  FiLoader,
  FiCheckCircle,
  FiKey,
  FiCheck,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./Layout";
import { resetPassword } from "@/service/AuthService";

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ["Weak", "Fair", "Good", "Strong"];
  const colors = ["#C0533B", "#C89B3C", "#5C8A3C", "#1F5C4E"];

  return {
    score,
    label: password ? labels[Math.max(0, score - 1)] : "",
    color: colors[Math.max(0, score - 1)],
  };
}

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token") || "";
  const [token, setToken] = React.useState(urlToken);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = React.useState<string | null>(null);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setError(null);

    if (!token) {
      setError("Enter the reset code or token received in your email.");
      return;
    }
    if (!password || !confirmPassword) {
      setError("Fill in both password fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Those passwords don't match.");
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }

    setStatus("loading");
    try {
      await resetPassword(token, password);
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error");
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(message || "Failed to reset password. Token may be invalid or expired.");
    }
  }

  return (
    <AuthLayout
      headline="A fresh key to the same vault."
      supportingText="Your existing sessions on other devices will be signed out once your new password is set."
      footerPrompt="Remembered it after all?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
    >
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
                Password updated
              </p>
              <p className="mt-1 text-sm text-[#5B6961] dark:text-[#8FA398]">
                You can now sign in with your new password.
              </p>
            </div>
            <Button
             
              className="mt-2 h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42]"
            >
              <Link href="/login" className="flex items-center justify-center gap-2">
                Continue to sign in
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
                Set a new password
              </h2>
              <p className="text-sm text-[#5B6961] dark:text-[#8FA398]">
                Make it something you haven&apos;t used here before.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-1.5"
              >
                <Label htmlFor="token" className="text-[#14201A] dark:text-[#E8ECE6]">
                  Reset code / token
                </Label>
                <div className="relative">
                  <FiKey className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
                  <Input
                    id="token"
                    type="text"
                    placeholder="Enter reset code"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="h-11 rounded-xl border-[#E4E1D6] bg-white pl-10 pr-4 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6]"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                className="space-y-1.5"
              >
                <Label htmlFor="password" className="text-[#14201A] dark:text-[#E8ECE6]">
                  New password
                </Label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter a new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-xl border-[#E4E1D6] bg-white pl-10 pr-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6961] transition-colors hover:text-[#14201A] dark:text-[#8FA398] dark:hover:text-[#E8ECE6]"
                  >
                    {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                  </button>
                </div>

                {password && (
                  <div className="pt-1">
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <motion.span
                          key={i}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.25, delay: i * 0.05 }}
                          className="h-1 flex-1 origin-left rounded-full"
                          style={{
                            backgroundColor: i < strength.score ? strength.color : "#E4E1D6",
                          }}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs" style={{ color: strength.color }}>
                      {strength.label}
                    </p>
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                className="space-y-1.5"
              >
                <Label htmlFor="confirmPassword" className="text-[#14201A] dark:text-[#E8ECE6]">
                  Confirm new password
                </Label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-11 rounded-xl border-[#E4E1D6] bg-white pl-10 pr-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6961] transition-colors hover:text-[#14201A] dark:text-[#8FA398] dark:hover:text-[#E8ECE6]"
                  >
                    {showConfirmPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                  </button>
                  {confirmPassword && confirmPassword === password && (
                    <FiCheck className="absolute right-10 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F5C4E]" />
                  )}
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
                      Updating…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Reset password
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