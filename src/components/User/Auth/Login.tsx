"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiAlertCircle,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";

import { useFormik } from "formik";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

import AuthLayout from "./Layout";

 
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useLogin, useGoogleLogin } from "@/hooks/AuthHooks";
import { extractAuthErrorMessage } from "@/lib/auth-errors";
import { isValidJwtToken, normalizeRole } from "@/lib/auth-session";
import {
  GooglePopupError,
  requestGoogleAccessTokenPopup,
} from "@/lib/google-oauth";
 

interface LoginFormValues {
  email: string;
  password: string;
  remember: boolean;
}

const getSafeRedirectUrl = (role?: string | null): string => {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//") && !redirect.startsWith("/login")) {
      return redirect;
    }
  }
  const normalized = normalizeRole(role);
  if (normalized === "ADMIN") return "/admin/dashboard";
  if (normalized === "PROVIDER") return "/provider";
  return "/home";
};

const LoginForm = () => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [isGooglePopupOpen, setIsGooglePopupOpen] = React.useState(false);
  const [googleError, setGoogleError] = React.useState<string | null>(null);
  const [loginError, setLoginError] = React.useState<string | null>(null);

  const router = useRouter();
  const { mutate, isPending } = useLogin();
  const googleLoginMutation = useGoogleLogin();

  const handleGoogleLogin = async () => {
    if (isPending || isGooglePopupOpen || googleLoginMutation.isPending) return;
    setGoogleError(null);
    setLoginError(null);
    setIsGooglePopupOpen(true);
    try {
      const accessToken = await requestGoogleAccessTokenPopup();
      const response = await googleLoginMutation.mutateAsync({ accessToken });
      if (!isValidJwtToken(response?.data?.accessToken)) {
        setGoogleError("Google login did not return a valid session. Please try again.");
        return;
      }
      const role = response?.data?.role;
      router.replace(getSafeRedirectUrl(role || "CUSTOMER"));
    } catch (err) {
      if (err instanceof GooglePopupError) {
        if (err.code !== "POPUP_CLOSED" && err.code !== "ACCESS_DENIED") {
          setGoogleError(err.message);
        }
        toast.error(err.message);
      } else {
        setGoogleError(
          extractAuthErrorMessage(err, "Google login failed. Please try again.")
        );
      }
    } finally {
      setIsGooglePopupOpen(false);
    }
  };

  const formik = useFormik<LoginFormValues>({
    initialValues: {
      email: "",
      password: "",
      remember: false,
    },
 
    onSubmit: (values) => {
      if (isPending || isGooglePopupOpen || googleLoginMutation.isPending) return;
      setLoginError(null);
      setGoogleError(null);
      mutate(
        {
          email: values.email.trim(),
          password: values.password,
        },
        {
          onSuccess: (data) => {
            if (!isValidJwtToken(data?.data?.accessToken)) {
              setLoginError("Server returned an invalid session. Please try again.");
              return;
            }
            router.replace(getSafeRedirectUrl(data?.data?.role || "CUSTOMER"));
          },
          onError: (err) => {
            setLoginError(
              extractAuthErrorMessage(err, "Login failed. Please try again.")
            );
          },
        }
      );
    },
 
    validate: (values) => {
      const errors: Partial<Record<keyof LoginFormValues, string>> = {};

      if (!values.email) {
        errors.email = "Email address is required.";
      } else if (
        !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ) {
        errors.email = "Please enter a valid email address.";
      }

      if (!values.password) {
        errors.password = "Password is required.";
      } else if (values.password.length < 5) {
        errors.password = "Password must be at least 8 characters.";
      }

      return errors;
    },
  });

  return (
    <AuthLayout
      headline="Every credential, in one locked room."
      supportingText="Vaultly gives your team a single, encrypted place to store, share and rotate passwords — without the spreadsheet."
      footerPrompt="New to Service HUB?"
      footerLinkLabel="Create an account"
      footerLinkHref="/signup"
    >
 

      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
          Welcome back
        </h2>

        <p className="text-sm text-[#5B6961] dark:text-[#8FA398]">
          Sign in to your vault to continue.
        </p>
      </div>
 

      <form
        onSubmit={formik.handleSubmit}
        noValidate
        className="mt-7 space-y-5"
      >
     

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="space-y-1.5"
        >
          <Label
            htmlFor="email"
            className="text-[#14201A] dark:text-[#E8ECE6]"
          >
            Email address
          </Label>

          <div className="relative">
            <FiMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />

            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={
                formik.touched.email && !!formik.errors.email
              }
              className={`h-11 rounded-xl bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
                formik.touched.email && formik.errors.email
                  ? "border-red-400"
                  : "border-[#E4E1D6] dark:border-[#1F2B24]"
              }`}
            />
          </div>

          {/* Email validation error */}

          <AnimatePresence>
            {formik.touched.email && formik.errors.email && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400"
              >
                <FiAlertCircle className="h-3.5 w-3.5" />

                {formik.errors.email}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
 

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <Label
              htmlFor="password"
              className="text-[#14201A] dark:text-[#E8ECE6]"
            >
              Password
            </Label>

            <Link
              href="/forgotpassword"
              className="text-xs text-[#1F5C4E] transition-colors hover:text-[#C89B3C] dark:text-[#8FA398] dark:hover:text-[#C89B3C]"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />

            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={
                formik.touched.password && !!formik.errors.password
              }
              className={`h-11 rounded-xl bg-white pl-10 pr-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
                formik.touched.password && formik.errors.password
                  ? "border-red-400"
                  : "border-[#E4E1D6] dark:border-[#1F2B24]"
              }`}
            />

           

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6961] transition-colors hover:text-[#14201A] dark:text-[#8FA398] dark:hover:text-[#E8ECE6]"
            >
              {showPassword ? (
                <FiEyeOff className="h-4 w-4" />
              ) : (
                <FiEye className="h-4 w-4" />
              )}
            </button>
          </div>

         

          <AnimatePresence>
            {formik.touched.password && formik.errors.password && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400"
              >
                <FiAlertCircle className="h-3.5 w-3.5" />

                {formik.errors.password}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

      
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="flex items-center gap-2"
        >
          <Checkbox
            id="remember"
            name="remember"
            checked={formik.values.remember}
            onCheckedChange={(checked) => {
              formik.setFieldValue("remember", checked === true);
            }}
          />

          <Label
            htmlFor="remember"
            className="text-sm font-normal text-[#5B6961] dark:text-[#8FA398]"
          >
            Keep me signed in on this device
          </Label>
        </motion.div>

        {loginError && (
          <div
            role="alert"
            className="space-y-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <div className="flex items-start gap-2">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
            {/verify your email|not verified/i.test(loginError) && (
              <div className="pl-6">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const email = formik.values.email.trim();
                    router.push(
                      email
                        ? `/verify-otp?email=${encodeURIComponent(email)}`
                        : "/verify-otp"
                    );
                  }}
                  className="h-7 rounded-lg border-red-300 bg-white px-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
                >
                  Verify Email
                </Button>
              </div>
            )}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <motion.div
            whileHover={{ scale: isPending ? 1 : 1.01 }}
            whileTap={{ scale: isPending ? 1 : 0.98 }}
          >
            <Button
              type="submit"
              disabled={isPending}
              className="h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                 

                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                  />

                  Logging in...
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

        <span className="text-xs text-[#5B6961] dark:text-[#8FA398]">
          or continue with
        </span>

        <Separator className="flex-1 bg-[#E4E1D6] dark:bg-[#1F2B24]" />
      </div>

      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGooglePopupOpen || googleLoginMutation.isPending}
          variant="outline"
          className="h-11 w-full rounded-xl border-[#E4E1D6] bg-white text-[#14201A] hover:bg-[#F5F6F1] dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6] dark:hover:bg-[#16241E] disabled:opacity-70"
        >
          {isGooglePopupOpen || googleLoginMutation.isPending ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Connecting to Google...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FcGoogle className="h-4 w-4" />
              Continue with Google
            </span>
          )}
        </Button>
        {googleError && (
          <p className="mt-2 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
            <FiAlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{googleError}</span>
          </p>
        )}
      </motion.div>

   

      <p className="mt-7 text-center text-sm text-[#5B6961] dark:text-[#8FA398]">
        Don&apos;t have an account?{" "}

        <Link
          href="/signup"
          className="font-medium text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]"
        >
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginForm;