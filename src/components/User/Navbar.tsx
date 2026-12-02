"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  FiHome,
  FiCalendar,
  FiMessageCircle,
  FiBell,
  FiUser,
  FiChevronDown,
  FiLogOut,
  FiSettings,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import ThemeToggle from "@/lib/ThemeToggle";
import { useAuthStore } from "@/store/AuthStore";
import { useHasValidAuthSession } from "@/lib/auth-session";
import { useUnreadCount } from "@/hooks/NotificationHooks";
import { useLogout } from "@/hooks/AuthHooks";

const NAV_LINKS = [
  { id: "home", label: "Home", href: "/home", icon: FiHome },
  { id: "bookings", label: "Bookings", href: "/bookings", icon: FiCalendar },
  { id: "messages", label: "Messages", href: "/messages", icon: FiMessageCircle },
  { id: "notifications", label: "Notifications", href: "/notifications", icon: FiBell },
  { id: "profile", label: "Profile", href: "/profile", icon: FiUser },
] as const;

interface NavbarProps {
  userName?: string;
  profileImage?: string;
  notificationCount?: number;
}

export default function Navbar({
  profileImage = "",
  notificationCount: propNotificationCount,
}: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false); // desktop profile dropdown
  const [mobileOpen, setMobileOpen] = useState(false); // mobile hamburger menu
  const logoutMutation = useLogout();
  const username = useAuthStore((state) => state.firstName);
  const isAuthenticated = useHasValidAuthSession();
  const unreadQuery = useUnreadCount();
  const notificationCount = propNotificationCount ?? unreadQuery.data?.unreadCount ?? 0;

  const isActive = (href: string) => pathname === href;

  // Close the mobile menu whenever the page changes
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Close with Escape + lock page scroll while the mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);

    logoutMutation.mutate();
};

  const mobileLinkClass = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
      active
        ? "bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]"
        : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-900"
    }`;

  return (
    <>
      {/* ================= DESKTOP NAVBAR ================= */}
      <header className="sticky top-0 z-30 hidden border-b border-neutral-100 bg-white/95 backdrop-blur md:block dark:border-neutral-900 dark:bg-neutral-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/home" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#B8860B] to-[#E3B341] text-sm font-bold text-white">
              S
            </span>
            <span className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              ServiceHub
            </span>
          </Link>

          {isAuthenticated && (
            <nav className="flex items-center gap-1">
              {NAV_LINKS.slice(0, 3).map(({ id, label, href }) => (
                <Link
                  key={id}
                  href={href}
                  className={`relative rounded-lg px-4 py-2 text-sm font-medium transition ${
                    isActive(href)
                      ? "text-[#96730B] dark:text-[#E3B341]"
                      : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                  }`}
                >
                  {label}
                  {isActive(href) && (
                    <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-[#B8860B] dark:bg-[#E3B341]" />
                  )}
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {isAuthenticated ? (
              <>
                <Link
                  href="/notifications"
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
                >
                  <FiBell className="h-5 w-5" />
                  {notificationCount > 0 && (
                    <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-[#B8860B] dark:bg-[#E3B341]" />
                  )}
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((value) => !value)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-neutral-100 dark:hover:bg-neutral-900"
                  >
                    <Avatar className="h-8 w-8 border border-neutral-200 dark:border-neutral-800">
                      <AvatarImage src={profileImage} alt={username || "User"} />
                      <AvatarFallback className="bg-[#FBF3DE] text-xs font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                        {username ? username[0].toUpperCase() : "U"}
                      </AvatarFallback>
                    </Avatar>

                    <span className="max-w-24 truncate text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      {username || "User"}
                    </span>

                    <FiChevronDown
                      className={`h-4 w-4 text-neutral-400 transition-transform ${
                        menuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-neutral-100 bg-white py-1.5 shadow-lg dark:border-neutral-800 dark:bg-neutral-900"
                    >
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        <FiUser className="h-4 w-4" />
                        My profile
                      </Link>

                      <Link
                        href="/settings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        <FiSettings className="h-4 w-4" />
                        Settings
                      </Link>

                      <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <FiLogOut className="h-4 w-4" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  className="rounded-lg bg-[#B8860B] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#96730B] dark:bg-[#E3B341] dark:text-neutral-950 dark:hover:bg-[#F0C65A]"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ================= MOBILE NAVBAR: logo + menu button only ================= */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-100 bg-white/95 px-4 backdrop-blur md:hidden dark:border-neutral-900 dark:bg-neutral-950/95">
        <Link href="/home" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#B8860B] to-[#E3B341] text-sm font-bold text-white">
            S
          </span>
          <span className="text-base font-semibold text-neutral-900 dark:text-neutral-50">
            ServiceHub
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileOpen ? "close" : "open"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </header>

      {/* Mobile menu (rendered outside the header so `fixed` works with its backdrop blur) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 bottom-0 top-14 z-20 bg-black/40 md:hidden"
          />
        )}
        {mobileOpen && (
          <motion.nav
            key="panel"
            id="mobile-menu"
            aria-label="Mobile menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-0 top-14 z-20 max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-neutral-100 bg-white p-4 shadow-xl md:hidden dark:border-neutral-900 dark:bg-neutral-950"
          >
            {isAuthenticated ? (
              <>
                <div className="mb-3 flex items-center gap-3 rounded-xl bg-neutral-50 p-3 dark:bg-neutral-900">
                  <Avatar className="h-10 w-10 border border-neutral-200 dark:border-neutral-800">
                    <AvatarImage src={profileImage} alt={username || "User"} />
                    <AvatarFallback className="bg-[#FBF3DE] text-sm font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                      {username ? username[0].toUpperCase() : "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Signed in as</p>
                    <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                      {username || "User"}
                    </p>
                  </div>
                </div>

                <ul className="space-y-1">
                  {NAV_LINKS.map(({ id, label, href, icon: Icon }) => (
                    <li key={id}>
                      <Link href={href} className={mobileLinkClass(isActive(href))}>
                        <Icon className="h-5 w-5" />
                        {label}
                        {id === "notifications" && notificationCount > 0 && (
                          <span className="ml-auto rounded-full bg-[#B8860B] px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-[#E3B341] dark:text-neutral-950">
                            {notificationCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/profile" className={mobileLinkClass(isActive("/profile"))}>
                      <FiSettings className="h-5 w-5" />
                      Settings
                    </Link>
                  </li>
                </ul>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  className="rounded-lg border border-neutral-200 px-4 py-3 text-center text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-900"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-[#B8860B] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#96730B] dark:bg-[#E3B341] dark:text-neutral-950 dark:hover:bg-[#F0C65A]"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-neutral-100 px-3 pt-3 dark:border-neutral-800">
              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Theme</span>
              <ThemeToggle />
            </div>

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <FiLogOut className="h-5 w-5" />
                Log out
              </button>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}