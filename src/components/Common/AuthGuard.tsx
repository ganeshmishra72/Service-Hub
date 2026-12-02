"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/AuthStore";
import { normalizeRole, useHasValidAuthSession } from "@/lib/auth-session";
import type { Role } from "@/lib/Types";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  redirectTo?: string;
}

function getDefaultDashboardForRole(role: Role | null): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "PROVIDER":
      return "/provider";
    case "CUSTOMER":
    default:
      return "/home";
  }
}

/**
 * Prevents protected routes and child data hooks from mounting or firing API calls
 * when no valid authenticated session exists. Waits for Zustand hydration to finish
 * so authenticated reloads do not flicker or trigger redirect loops.
 */
export function AuthGuard({ children, allowedRoles, redirectTo }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const rawRole = useAuthStore((state) => state.role);
  const hasValidSession = useHasValidAuthSession();

  const normalizedRole = normalizeRole(rawRole);
  const roleAllowed =
    !allowedRoles ||
    allowedRoles.length === 0 ||
    (normalizedRole !== null && allowedRoles.includes(normalizedRole));

  useEffect(() => {
    if (!hasHydrated) return;

    if (!hasValidSession) {
      const target =
        redirectTo ||
        `/login?redirect=${encodeURIComponent(pathname || "/home")}`;
      if (!pathname?.startsWith("/login")) {
        router.replace(target);
      }
      return;
    }

    if (!roleAllowed) {
      const fallback = getDefaultDashboardForRole(normalizedRole);
      if (pathname !== fallback) {
        router.replace(fallback);
      }
    }
  }, [hasHydrated, hasValidSession, roleAllowed, normalizedRole, pathname, redirectTo, router]);

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E3C56A]/30 border-t-[#B8860B]" />
      </div>
    );
  }

  if (!hasValidSession || !roleAllowed) {
    return null;
  }

  return <>{children}</>;
}
