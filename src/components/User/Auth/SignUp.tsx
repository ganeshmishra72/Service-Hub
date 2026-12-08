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

import { useFormik } from "formik";

 

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useRegister, useGoogleLogin } from "@/hooks/AuthHooks";
import { Role } from "@/lib/Types";
import { normalizeRole } from "@/lib/auth-session";
import {
  GooglePopupError,
  requestGoogleAccessTokenPopup,
} from "@/lib/google-oauth";

interface RegisterFormValues {
   username: string,
  fullName: string,
  email: string,
  phoneNumber: string,
  password: string,
  role: Role,
  confirmPassword: string,
  acceptedTerms: false,
}

 
function getPasswordStrength(password: string) {
  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ["Weak", "Fair", "Good", "Strong"];

  const colors = [
    "#C0533B",
    "#C89B3C",
    "#5C8A3C",
    "#1F5C4E",
  ];

  return {
    score,
    label: password
      ? labels[Math.max(0, score - 1)]
      : "",
    color: colors[Math.max(0, score - 1)],
  };
}

const RegisterForm = () => {
  const [showPassword, setShowPassword] = React.useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    React.useState(false);

 
  const { mutate, isPending } = useRegister();
  const googleLoginMutation = useGoogleLogin();
  const [isGooglePopupOpen, setIsGooglePopupOpen] = React.useState(false);
  const [googleError, setGoogleError] = React.useState<string | null>(null);

  const router = useRouter();

  const handleGoogleSignup = async () => {
    if (isGooglePopupOpen || googleLoginMutation.isPending) return;
    setGoogleError(null);
    setIsGooglePopupOpen(true);
    try {
      const accessToken = await requestGoogleAccessTokenPopup();
      const res = await googleLoginMutation.mutateAsync({ accessToken });
      const role = normalizeRole(res?.data?.role);
      if (role === "ADMIN") router.replace("/admin/dashboard");
      else if (role === "PROVIDER") router.replace("/provider");
      else router.replace("/home");
    } catch (err) {
      if (err instanceof GooglePopupError) {
        if (err.code !== "POPUP_CLOSED" && err.code !== "ACCESS_DENIED") {
          setGoogleError(err.message);
        }
        toast.error(err.message);
      } else {
        setGoogleError("Google sign-up failed. Please try again.");
      }
    } finally {
      setIsGooglePopupOpen(false);
    }
  };
 
  const formik = useFormik<RegisterFormValues>({
    initialValues: {
      username: "",
  
      fullName: "",
  
      email: "",
  
      phoneNumber: "",
  
      password: "",
  
      role: "CUSTOMER",
      confirmPassword: "",
      acceptedTerms: false,
    },

  
    onSubmit: (values) => {
      
 
        const registerData = {
    username: values.username,
    fullName: values.fullName,
    email: values.email,
    phoneNumber: values.phoneNumber,
    password: values.password,
    role: values.role,
  };
   console.log("Register API Data:", registerData);
      mutate(registerData, {
        onSuccess: (data) => {
          console.log("Registration successful:", data);

          /**
           * Backend requires email verification before login,
           * so continue to the OTP step with the registered email.
           */
          router.replace(`/verify-otp?email=${encodeURIComponent(values.email)}`);

          router.refresh();
        },

        onError: (error: any) => {
          console.error("Registration failed:", error);

          /**
           * API error handling can be added here.
           *
           * Example:
           *
           * toast.error(
           *   error?.response?.data?.message ||
           *   "Unable to create account."
           * );
           */
        },
      });
    },

    /**
     * ================================================================
     * FORMIK VALIDATION
     * ================================================================
     */
    validate: (values) => {
      const errors: Partial<
        Record<keyof RegisterFormValues, string>
      > = {};

      /**
       * Full name
       */
      if (!values.username.trim()) {
  errors.username = "Username is required.";
} else if (values.username.trim().length < 3) {
  errors.username = "Username must be at least 3 characters.";
}
      if (!values.fullName.trim()) {
        errors.fullName = "Full name is required.";
      } else if (values.fullName.trim().length < 2) {
        errors.fullName = "Full name must be at least 2 characters.";
      }

      /**
       * Email
       */
      if (!values.email.trim()) {
        errors.email = "Email address is required.";
      } else if (
        !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(
          values.email
        )
      ) {
        errors.email = "Please enter a valid email address.";
      }

      /**
       * Password
       */
      if (!values.phoneNumber.trim()) {
  errors.phoneNumber = "Phone number is required.";
} else if (!/^[0-9]{10}$/.test(values.phoneNumber)) {
  errors.phoneNumber = "Phone number must be 10 digits.";
}
      if (!values.password) {
        errors.password = "Password is required.";
      } else if (values.password.trim().length < 8) {
        errors.password =
          "Password must be at least 8 characters.";
      } else if (!/[A-Z]/.test(values.password)) {
        errors.password =
          "Password must contain at least one uppercase letter.";
      } else if (!/[0-9]/.test(values.password)) {
        errors.password =
          "Password must contain at least one number.";
      } else if (!/[^A-Za-z0-9]/.test(values.password)) {
        errors.password =
          "Password must contain at least one special character.";
      }

      /**
       * Confirm password
       */
      if (!values.confirmPassword) {
        errors.confirmPassword =
          "Please confirm your password.";
      } else if (
        values.password !== values.confirmPassword
      ) {
        errors.confirmPassword =
          "Those passwords don't match.";
      }

      /**
       * Terms
       */
      if (!values.acceptedTerms) {
        errors.acceptedTerms =
          "You must accept the Terms of Service and Privacy Policy.";
      }

      return errors;
    },
  });

  /**
   * Password strength
   *
   * This now reads directly from Formik.
   */
  const strength = getPasswordStrength(
    formik.values.password
  );

  return (
    <AuthLayout
      headline="Stop pasting passwords into chat."
      supportingText="Set up your vault in minutes and give every teammate access to exactly what they need — nothing more."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
    >
      {/* ============================================================
          HEADER
      ============================================================= */}

      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl text-[#14201A] dark:text-[#E8ECE6]">
          Create your account
        </h2>

        <p className="text-sm text-[#5B6961] dark:text-[#8FA398]">
          It only takes a couple of minutes.
        </p>
      </div>

      {/* ============================================================
          REGISTER FORM
      ============================================================= */}

      <form
        onSubmit={formik.handleSubmit}
        noValidate
        className="mt-7 space-y-4"
      >

        <motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{
    duration: 0.35,
    delay: 0.05,
  }}
  className="space-y-1.5"
>
  <Label
    htmlFor="username"
    className="text-[#14201A] dark:text-[#E8ECE6]"
  >
    Username
  </Label>

  <div className="relative">
    <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />

    <Input
      id="username"
      name="username"
      autoComplete="username"
      placeholder="demo2"
      value={formik.values.username}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      aria-invalid={
        formik.touched.username &&
        !!formik.errors.username
      }
      className={`h-11 rounded-xl bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
        formik.touched.username &&
        formik.errors.username
          ? "border-red-400"
          : "border-[#E4E1D6] dark:border-[#1F2B24]"
      }`}
    />
  </div>

  {formik.touched.username &&
    formik.errors.username && (
      <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
        <FiAlertCircle className="h-3.5 w-3.5" />
        {formik.errors.username}
      </p>
    )}
</motion.div>
        {/* ==========================================================
            FULL NAME
        =========================================================== */}


        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.05,
          }}
          className="space-y-1.5"
        >
          
          <Label
            htmlFor="fullName"
            className="text-[#14201A] dark:text-[#E8ECE6]"
          >
            Full name
          </Label>

          <div className="relative">
            <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />

            <Input
              id="fullName"
              name="fullName"
              autoComplete="name"
              placeholder="Jordan Lee"
              value={formik.values.fullName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={
                formik.touched.fullName &&
                !!formik.errors.fullName
              }
              className={`h-11 rounded-xl bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
                formik.touched.fullName &&
                formik.errors.fullName
                  ? "border-red-400"
                  : "border-[#E4E1D6] dark:border-[#1F2B24]"
              }`}
            />
          </div>

          {formik.touched.fullName &&
            formik.errors.fullName && (
              <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                <FiAlertCircle className="h-3.5 w-3.5" />

                {formik.errors.fullName}
              </p>
            )}
        </motion.div>

        {/* ==========================================================
            EMAIL
        =========================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.1,
          }}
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
                formik.touched.email &&
                !!formik.errors.email
              }
              className={`h-11 rounded-xl bg-white pl-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
                formik.touched.email &&
                formik.errors.email
                  ? "border-red-400"
                  : "border-[#E4E1D6] dark:border-[#1F2B24]"
              }`}
            />
          </div>

          {formik.touched.email &&
            formik.errors.email && (
              <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                <FiAlertCircle className="h-3.5 w-3.5" />

                {formik.errors.email}
              </p>
            )}
        </motion.div>

        <motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{
    duration: 0.35,
    delay: 0.15,
  }}
  className="space-y-1.5"
>
  <Label
    htmlFor="phoneNumber"
    className="text-[#14201A] dark:text-[#E8ECE6]"
  >
    Phone number
  </Label>

  <div className="relative">
    <Input
      id="phoneNumber"
      name="phoneNumber"
      type="tel"
      autoComplete="tel"
      placeholder="860032451"
      value={formik.values.phoneNumber}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      aria-invalid={
        formik.touched.phoneNumber &&
        !!formik.errors.phoneNumber
      }
      className={`h-11 rounded-xl bg-white transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
        formik.touched.phoneNumber &&
        formik.errors.phoneNumber
          ? "border-red-400"
          : "border-[#E4E1D6] dark:border-[#1F2B24]"
      }`}
    />
  </div>

  {formik.touched.phoneNumber &&
    formik.errors.phoneNumber && (
      <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
        <FiAlertCircle className="h-3.5 w-3.5" />
        {formik.errors.phoneNumber}
      </p>
    )}
</motion.div>

        {/* ==========================================================
            PASSWORD
        =========================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.15,
          }}
          className="space-y-1.5"
        >
          <Label
            htmlFor="password"
            className="text-[#14201A] dark:text-[#E8ECE6]"
          >
            Password
          </Label>

          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />

            <Input
              id="password"
              name="password"
              type={
                showPassword ? "text" : "password"
              }
              autoComplete="new-password"
              placeholder="Create a password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={
                formik.touched.password &&
                !!formik.errors.password
              }
              className={`h-11 rounded-xl bg-white pl-10 pr-10 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
                formik.touched.password &&
                formik.errors.password
                  ? "border-red-400"
                  : "border-[#E4E1D6] dark:border-[#1F2B24]"
              }`}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((s) => !s)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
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

          {/* Password strength */}

          {formik.values.password && (
            <div className="pt-1">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <motion.span
                    key={i}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: 0.25,
                      delay: i * 0.05,
                    }}
                    className="h-1 flex-1 origin-left rounded-full"
                    style={{
                      backgroundColor:
                        i < strength.score
                          ? strength.color
                          : "#E4E1D6",
                    }}
                  />
                ))}
              </div>

              <p
                className="mt-1 text-xs"
                style={{
                  color: strength.color,
                }}
              >
                {strength.label}
              </p>
            </div>
          )}

          {formik.touched.password &&
            formik.errors.password && (
              <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                <FiAlertCircle className="h-3.5 w-3.5" />

                {formik.errors.password}
              </p>
            )}
        </motion.div>

        {/* ==========================================================
            CONFIRM PASSWORD
        =========================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.2,
          }}
          className="space-y-1.5"
        >
          <Label
            htmlFor="confirmPassword"
            className="text-[#14201A] dark:text-[#E8ECE6]"
          >
            Confirm password
          </Label>

          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6961] dark:text-[#8FA398]" />

            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={
                formik.touched.confirmPassword &&
                !!formik.errors.confirmPassword
              }
              className={`h-11 rounded-xl bg-white pl-10 pr-16 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B3C]/40 dark:bg-[#12211C] dark:text-[#E8ECE6] ${
                formik.touched.confirmPassword &&
                formik.errors.confirmPassword
                  ? "border-red-400"
                  : "border-[#E4E1D6] dark:border-[#1F2B24]"
              }`}
            />

            {/* Password matched icon */}

            {formik.values.confirmPassword &&
              formik.values.confirmPassword ===
                formik.values.password && (
                <FiCheck className="absolute right-10 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F5C4E]" />
              )}

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(
                  (s) => !s
                )
              }
              aria-label={
                showConfirmPassword
                  ? "Hide password"
                  : "Show password"
              }
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6961] transition-colors hover:text-[#14201A] dark:text-[#8FA398] dark:hover:text-[#E8ECE6]"
            >
              {showConfirmPassword ? (
                <FiEyeOff className="h-4 w-4" />
              ) : (
                <FiEye className="h-4 w-4" />
              )}
            </button>
          </div>

          {formik.touched.confirmPassword &&
            formik.errors.confirmPassword && (
              <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                <FiAlertCircle className="h-3.5 w-3.5" />

                {formik.errors.confirmPassword}
              </p>
            )}
        </motion.div>

        {/* ==========================================================
            TERMS & CONDITIONS
        =========================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.25,
          }}
          className="flex items-start gap-2 pt-1"
        >
          <Checkbox
            id="acceptedTerms"
            name="acceptedTerms"
            checked={formik.values.acceptedTerms}
            onCheckedChange={(checked) => {
              formik.setFieldValue(
                "acceptedTerms",
                checked === true
              );

              formik.setFieldTouched(
                "acceptedTerms",
                true
              );
            }}
            className="mt-0.5"
          />

          <div>
            <Label
              htmlFor="acceptedTerms"
              className="text-sm font-normal leading-snug text-[#5B6961] dark:text-[#8FA398]"
            >
              I agree to the{" "}

              <Link
                href="/terms"
                className="text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]"
              >
                Terms of Service
              </Link>{" "}

              and{" "}

              <Link
                href="/privacy"
                className="text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]"
              >
                Privacy Policy
              </Link>
            </Label>

            {formik.touched.acceptedTerms &&
              formik.errors.acceptedTerms && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <FiAlertCircle className="h-3.5 w-3.5" />

                  {formik.errors.acceptedTerms}
                </p>
              )}
          </div>
        </motion.div>

        {/* ==========================================================
            SUBMIT BUTTON
        =========================================================== */}

        <motion.div
          whileHover={{
            scale: isPending ? 1 : 1.01,
          }}
          whileTap={{
            scale: isPending ? 1 : 0.98,
          }}
          className="pt-1"
        >
          <Button
            type="submit"
            disabled={isPending}
            className="h-11 w-full rounded-xl bg-[#1F5C4E] text-[#F5F6F1] hover:bg-[#1A4E42] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <FiLoader className="h-4 w-4 animate-spin" />

                Creating account...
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

      {/* ============================================================
          SOCIAL LOGIN
      ============================================================= */}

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
          variant="outline"
          onClick={handleGoogleSignup}
          disabled={isGooglePopupOpen || googleLoginMutation.isPending}
          className="h-11 w-full rounded-xl border-[#E4E1D6] bg-white text-[#14201A] hover:bg-[#F5F6F1] dark:border-[#1F2B24] dark:bg-[#12211C] dark:text-[#E8ECE6] dark:hover:bg-[#16241E] disabled:opacity-70"
        >
          {isGooglePopupOpen || googleLoginMutation.isPending ? (
            <span className="flex items-center gap-2">
              <FiLoader className="h-4 w-4 animate-spin" />
              Connecting to Google...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FcGoogle className="mr-2 h-4 w-4" />
              Sign up with Google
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

      {/* ============================================================
          LOGIN LINK
      ============================================================= */}

      <p className="mt-7 text-center text-sm text-[#5B6961] dark:text-[#8FA398]">
        Already have an account?{" "}

        <Link
          href="/login"
          className="font-medium text-[#1F5C4E] hover:text-[#C89B3C] dark:text-[#C89B3C]"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterForm;
