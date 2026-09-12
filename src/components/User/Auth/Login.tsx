"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiAlertCircle, FiLoader } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import AuthLayout from "./Layout";

interface LoginFormValues {
  email: string;
  password: string;
  remember: boolean;
}

export default function LoginForm() {
  const [values, setValues] = React.useState<LoginFormValues>({
    email: "",
    password: "",
    remember: false,
  });
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!values.email || !values.password) {
      setError("Enter your email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: call sign-in API
      await new Promise((resolve) => setTimeout(resolve, 1200));
    } catch {
      setError("We couldn't sign you in. Check your details and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      headline="Every credential, in one locked room."
      supportingText="Vaultly gives your team a single, encrypted place to store, share and rotate passwords — without the spreadsheet."
      footerPrompt="New to Service HUB?"
      footerLinkLabel="Create an account"
      footerLinkHref="/register"
    >
      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
          Welcome back
        </h2>
        <p className="text-sm text-[#5B6961] dark:text-[#8FA398]">
          Sign in to your vault to continue.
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
              value={values.email}
              onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
              aria-invalid={!!error}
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-[#14201A] dark:text-[#E8ECE6]">
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs text-[#1F5C4E] transition-colors hover:text-[#C89B3C] dark:text-[#8FA398] dark:hover:text-[#C89B3C]"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={values.password}
              onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
              aria-invalid={!!error}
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="flex items-center gap-2"
        >
          <Checkbox
            id="remember"
            checked={values.remember}
            onCheckedChange={(checked) =>
              setValues((v) => ({ ...v, remember: checked === true }))
            }
          />
          <Label htmlFor="remember" className="text-sm font-normal text-[#5B6961] dark:text-[#8FA398]">
            Keep me signed in on this device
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

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42] disabled:opacity-70"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <FiLoader className="h-4 w-4 animate-spin" />
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in
                  <FiArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </motion.div>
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
          Continue with Google
        </Button>
      </motion.div>

      <p className="mt-7 text-center text-sm text-[#5B6961] dark:text-[#8FA398]">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}