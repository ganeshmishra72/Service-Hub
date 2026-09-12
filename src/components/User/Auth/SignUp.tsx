"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiAlertCircle,
  FiLoader,
  FiCheck,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import AuthLayout from "./Layout";

interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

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

export default function RegisterForm() {
  const [values, setValues] = React.useState<RegisterFormValues>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  });
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const strength = getPasswordStrength(values.password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!values.fullName || !values.email || !values.password) {
      setError("Fill in every field to create your account.");
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError("Those passwords don't match.");
      return;
    }
    if (!values.acceptedTerms) {
      setError("Accept the terms of service to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: call sign-up API
      await new Promise((resolve) => setTimeout(resolve, 1200));
    } catch {
      setError("We couldn't create your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      headline="Stop pasting passwords into chat."
      supportingText="Set up your vault in minutes and give every teammate access to exactly what they need — nothing more."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
    >
      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
          Create your account
        </h2>
        <p className="text-sm text-[#5B6961] dark:text-[#8FA398]">
          It only takes a couple of minutes.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="space-y-1.5"
        >
          <Label htmlFor="fullName" className="text-[#14201A] dark:text-[#E8ECE6]">
            Full name
          </Label>
          <div className="relative">
            <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
            <Input
              id="fullName"
              autoComplete="name"
              placeholder="Jordan Lee"
              value={values.fullName}
              onChange={(e) => setValues((v) => ({ ...v, fullName: e.target.value }))}
              className="h-11 rounded-xl border-[#E4E1D6] bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6]"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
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
              value={values.email}
              onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
              className="h-11 rounded-xl border-[#E4E1D6] bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6]"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="space-y-1.5"
        >
          <Label htmlFor="password" className="text-[#14201A] dark:text-[#E8ECE6]">
            Password
          </Label>
          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              value={values.password}
              onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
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

          {values.password && (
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
          transition={{ duration: 0.35, delay: 0.2 }}
          className="space-y-1.5"
        >
          <Label htmlFor="confirmPassword" className="text-[#14201A] dark:text-[#E8ECE6]">
            Confirm password
          </Label>
          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={values.confirmPassword}
              onChange={(e) => setValues((v) => ({ ...v, confirmPassword: e.target.value }))}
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
            {values.confirmPassword && values.confirmPassword === values.password && (
              <FiCheck className="absolute right-10 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F5C4E]" />
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.25 }}
          className="flex items-start gap-2 pt-1"
        >
          <Checkbox
            id="terms"
            checked={values.acceptedTerms}
            onCheckedChange={(checked) =>
              setValues((v) => ({ ...v, acceptedTerms: checked === true }))
            }
            className="mt-0.5"
          />
          <Label htmlFor="terms" className="text-sm font-normal leading-snug text-[#5B6961] dark:text-[#8FA398]">
            I agree to the{" "}
            <Link href="/terms" className="text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]">
              Privacy Policy
            </Link>
          </Label>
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

        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="pt-1">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42] disabled:opacity-70"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <FiLoader className="h-4 w-4 animate-spin" />
                Creating account…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Create account
                <FiArrowRight className="h-4 w-4" />
              </span>
            )}
          </Button>
        </motion.div>
      </form>

      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1 bg-[#E4E1D6] dark:bg-[#1F2B24]" />
        <span className="text-xs text-[#5B6961] dark:text-[#8FA398]">or continue with</span>
        <Separator className="flex-1 bg-[#E4E1D6] dark:bg-[#1F2B24]" />
      </div>

      <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl border-[#E4E1D6] bg-white text-[#14201A] hover:bg-[#F5F6F1] dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6] dark:hover:bg-[#16241E]"
        >
          <FcGoogle className="mr-2 h-4 w-4" />
          Sign up with Google
        </Button>
      </motion.div>

      <p className="mt-7 text-center text-sm text-[#5B6961] dark:text-[#8FA398]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}