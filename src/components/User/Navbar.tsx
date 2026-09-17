"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiCalendar,
  FiMessageCircle,
  FiBell,
  FiUser,
  FiChevronDown,
  FiLogOut,
  FiSettings,
} from "react-icons/fi";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import ThemeToggle from "@/lib/ThemeToggle";


// ==================================================
// NAV CONFIG
// ==================================================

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
  userName = "Rahul",
  profileImage = "",
  notificationCount = 3,
}: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* ================= DESKTOP / TABLET TOP NAV ================= */}
      <header className="sticky top-0 z-30 hidden border-b border-neutral-100 bg-white/95 backdrop-blur md:block dark:border-neutral-900 dark:bg-neutral-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          {/* Brand */}
          <Link href="/home" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#B8860B] to-[#E3B341] text-sm font-bold text-white">
              S
            </span>
            <span className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              ServiceHub
            </span>
          </Link>

          {/* Links */}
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

          {/* Right cluster */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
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

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-neutral-100 dark:hover:bg-neutral-900"
              >
                <Avatar className="h-8 w-8 border border-neutral-200 dark:border-neutral-800">
                  <AvatarImage src={profileImage} alt={userName} />
                  <AvatarFallback className="bg-[#FBF3DE] text-xs font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                    {userName[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  {userName}
                </span>
                <FiChevronDown className="h-4 w-4 text-neutral-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-neutral-100 bg-white py-1.5 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <FiUser className="h-4 w-4" /> My profile
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <FiSettings className="h-4 w-4" /> Settings
                  </Link>
                  <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
                  <button className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10">
                    <FiLogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ================= MOBILE TOP BAR ================= */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-neutral-100 bg-white/95 px-4 py-3 backdrop-blur md:hidden dark:border-neutral-900 dark:bg-neutral-950/95">
        <Link href="/home" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#B8860B] to-[#E3B341] text-sm font-bold text-white">
            S
          </span>
          <span className="text-base font-semibold text-neutral-900 dark:text-neutral-50">
            ServiceHub
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 dark:text-neutral-300"
          >
            <FiBell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-[#B8860B] dark:bg-[#E3B341]" />
            )}
          </Link>
          <Link href="/profile">
            <Avatar className="h-8 w-8 border border-neutral-200 dark:border-neutral-800">
              <AvatarImage src={profileImage} alt={userName} />
              <AvatarFallback className="bg-[#FBF3DE] text-xs font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                {userName[0]}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </header>

      {/* ================= MOBILE BOTTOM TAB BAR ================= */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-100 bg-white/95 backdrop-blur md:hidden dark:border-neutral-900 dark:bg-neutral-950/95">
        <div className="flex items-center justify-between px-2 py-2">
          {NAV_LINKS.map(({ id, label, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={id}
                href={href}
                className="flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5"
              >
                <Icon
                  className={`h-5 w-5 ${
                    active
                      ? "text-[#B8860B] dark:text-[#E3B341]"
                      : "text-neutral-400 dark:text-neutral-500"
                  }`}
                />
                <span
                  className={`text-[10px] font-medium ${
                    active
                      ? "text-[#B8860B] dark:text-[#E3B341]"
                      : "text-neutral-400 dark:text-neutral-500"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
