"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence, animate, motion, useInView, useReducedMotion,
  useScroll, useSpring, useTransform,
} from "motion/react";
import { CalendarClock, IndianRupee, LayoutList, Menu, Search, ShieldCheck, Wrench, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "@/lib/ThemeToggle";
import { useAuthStore } from "@/store/AuthStore";
import Footer from "@/components/User/Footer";

const GOLD = "bg-[#E3B341] text-black hover:bg-[#E3B341]/90";
const GOLD_TEXT = "text-[#9a7410] dark:text-[#E3B341]";

const categories = ["Plumbing", "Electrical", "AC Repair", "Cleaning", "Carpentry", "Fan Repair", "Painting", "Pest Control", "Appliance Repair", "Water Purifier"];

const steps = [
  { icon: Search, t: "Choose a service", d: "Search or pick a category. See the starting price before you book." },
  { icon: CalendarClock, t: "Pick a time", d: "Select a slot that suits you, or use Emergency Help for a response within 30 minutes." },
  { icon: Wrench, t: "Get it fixed", d: "A verified professional arrives, finishes the job, and you pay when it's done." },
];

const reasons = [
  { icon: ShieldCheck, t: "Verified professionals", d: "Every provider is ID-checked and reviewed before taking jobs." },
  { icon: Zap, t: "Emergency response", d: "Burst pipe or power cut? Priority help reaches you within 30 minutes." },
  { icon: IndianRupee, t: "Clear pricing", d: "Prices start from ₹149. No surprise charges after the work begins." },
  { icon: LayoutList, t: "Track every booking", d: "See status, history and past services in one place." },
];

const stages = [
  { label: "Request sent", sub: "AC Repair · Tomorrow, 10:00 AM", pct: 25 },
  { label: "Professional assigned", sub: "Ramesh K. · 4.8 rating · 212 jobs", pct: 55 },
  { label: "On the way", sub: "Arriving in 18 minutes", pct: 85 },
  { label: "Completed", sub: "Rate your service", pct: 100 },
];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const rise = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } } };
const view = { once: true, amount: 0.3 };

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setN(to);
    const c = animate(0, to, { duration: 1.4, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>{n.toLocaleString("en-IN")}{suffix}</span>;
}


/* The memorable moment: a booking that progresses on its own */
function LiveBooking() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % stages.length), 2600);
    return () => clearInterval(id);
  }, []);
  const s = stages[i];
  return (
    <motion.div
      animate={{ y: [0, -12, 0], rotate: [-1, 1, -1] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      className="w-full max-w-sm"
    >
      <Card className="shadow-2xl">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-full bg-[#E3B341]/15 text-lg">❄</div>
            <div>
              <p className="font-semibold">AC Repair</p>
              <p className="text-xs text-muted-foreground">Booking #SH-2041</p>
            </div>
            <Badge variant="outline" className="ml-auto border-emerald-500/40 text-emerald-600 dark:text-emerald-300">
              {i === 3 ? "Completed" : "Live"}
            </Badge>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <motion.div className="h-full rounded-full bg-[#E3B341]" animate={{ width: `${s.pct}%` }} transition={{ duration: 1, ease: "easeOut" }} />
          </div>
          <div className="min-h-[56px]">
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
                <p className={`font-semibold ${GOLD_TEXT}`}>{s.label}</p>
                <p className="text-sm text-muted-foreground">{s.sub}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex gap-1.5">
            {stages.map((_, k) => (
              <span key={k} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${k <= i ? "bg-[#E3B341]" : "bg-muted"}`} />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CTAButton({ href, children, large }: { href: string; children: React.ReactNode; large?: boolean }) {
  return (
    <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }} className="inline-block">
      <Button  size={large ? "lg" : "default"} className={`${GOLD} ${large ? "h-12 px-8 text-base" : ""} font-semibold`}>
        <Link href={href}>{children}</Link>
      </Button>
    </motion.div>
  );
}

const MENU_LINKS = [
  { label: "About", href: "#about" },
  { label: "How it works", href: "#how" },
  { label: "Demo", href: "#demo" },
];

export default function Landing() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = mounted && Boolean(accessToken);
  useEffect(() => setMounted(true), []);

  // Mobile menu: Escape closes it, page scroll is locked, and it closes if the screen grows to desktop size
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const onResize = () => mq.matches && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const demoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: demoP } = useScroll({ target: demoRef, offset: ["start end", "center center"] });
  const demoScale = useTransform(demoP, [0, 1], [0.88, 1]);
  const demoOpacity = useTransform(demoP, [0, 1], [0.4, 1]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-background font-serif text-foreground">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-[#E3B341]" />

      {/* NAV */}
      <motion.header
        initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
        className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-[#E3B341] font-bold text-black">S</span>
            <span className="text-xl font-bold">ServiceHub</span>
          </Link>

          {/* Desktop */}
          <nav className="hidden gap-8 text-sm text-muted-foreground md:flex">
            {MENU_LINKS.map((l) => <a key={l.href} href={l.href} className="hover:text-foreground">{l.label}</a>)}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            {isAuthenticated ? (
              <Button  className={`${GOLD} font-semibold`}><Link href="/home">Open app</Link></Button>
            ) : (
              <>
                <Button  variant="ghost"><Link href="/login">Login</Link></Button>
                <Button  className={`${GOLD} font-semibold`}><Link href="/signup">Sign Up</Link></Button>
              </>
            )}
          </div>

          {/* Mobile: menu button only */}
          <Button
            variant="ghost" size="icon" className="md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "open"}
                initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </motion.header>

      {/* Mobile menu (outside the header so `fixed` isn't affected by its backdrop blur) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 bottom-0 top-16 z-30 bg-black/50 md:hidden"
          />
        )}
        {mobileOpen && (
          <motion.nav
            key="panel" id="mobile-menu" aria-label="Mobile menu"
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-0 top-16 z-30 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-background p-4 shadow-xl md:hidden"
          >
            <ul className="space-y-1">
              {MENU_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href} onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-3 text-base font-medium hover:bg-muted"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-border px-3 pt-3">
              <span className="text-sm font-medium">Theme</span>
              <ThemeToggle />
            </div>

            <div className="mt-4 grid gap-3">
              {isAuthenticated ? (
                <Button  className={`${GOLD} h-11 font-semibold`}><Link href="/home">Open app</Link></Button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button  variant="outline" className="h-11"><Link href="/login">Login</Link></Button>
                  <Button  className={`${GOLD} h-11 font-semibold`}><Link href="/signup">Sign Up</Link></Button>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* HERO */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 md:grid-cols-2 md:pb-24 md:pt-24">
        <motion.div
          aria-hidden animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }} transition={{ duration: 6, repeat: Infinity }}
          className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full bg-[#E3B341]/20 blur-3xl"
        />
        <motion.div variants={stagger} initial="hidden" animate="show" className="relative">
          <motion.h1 variants={rise} className="text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl">
            Home repairs, booked in a minute.
          </motion.h1>
          <motion.p variants={rise} className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            ServiceHub connects you with verified plumbers, electricians, AC technicians and cleaners near you. Clear prices, tracked bookings, and help in 30 minutes when it's urgent.
          </motion.p>
          <motion.div variants={rise} className="mt-9 flex flex-wrap items-center gap-4">
            <CTAButton href="/home" large>Get Started</CTAButton>
            <Button  variant="outline" size="lg" className="h-12 px-8 text-base"><a href="#demo">See how it works</a></Button>
          </motion.div>
          <motion.p variants={rise} className="mt-6 text-sm text-muted-foreground">Free to join. Pay only for the service you book.</motion.p>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="relative flex justify-center md:justify-end">
          <LiveBooking />
        </motion.div>
      </section>

      {/* MARQUEE */}
      <section aria-label="Services" className="overflow-hidden border-y border-border py-5">
        <motion.div
          animate={{ x: ["0%", "-50%"] }} transition={{ duration: 32, ease: "linear", repeat: Infinity }}
          className="flex w-max gap-12 pr-12 text-lg text-muted-foreground"
        >
          {[...categories, ...categories].map((c, k) => <span key={k} className="whitespace-nowrap">{c}</span>)}
        </motion.div>
      </section>

      {/* STATS */}
      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-20 text-center md:grid-cols-4">
        {[
          { n: 12000, s: "+", l: "Jobs completed" },
          { n: 850, s: "+", l: "Verified professionals" },
          { n: 30, s: " min", l: "Emergency response" },
          { n: 48, s: "/50", l: "Average rating" },
        ].map((x) => (
          <div key={x.l}>
            <p className={`text-4xl font-bold md:text-5xl ${GOLD_TEXT}`}><Counter to={x.n} suffix={x.s} /></p>
            <p className="mt-2 text-sm text-muted-foreground">{x.l}</p>
          </div>
        ))}
      </section>

      {/* ABOUT */}
      <motion.section id="about" variants={stagger} initial="hidden" whileInView="show" viewport={view} className="mx-auto max-w-4xl px-6 py-16 text-center">
        <motion.h2 variants={rise} className="text-3xl font-bold md:text-4xl">What is ServiceHub?</motion.h2>
        <motion.p variants={rise} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Finding a reliable repair person usually means phone calls, haggling and waiting. ServiceHub puts everything in one app: browse services, see prices up front, book a time, and follow your booking until the job is done.
        </motion.p>
      </motion.section>

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold md:text-4xl">Three steps to a fixed problem</h2>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={view} className="relative mt-16 grid gap-10 md:grid-cols-3">
          <motion.div
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.3 }}
            style={{ transformOrigin: "left" }}
            className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-[#E3B341] to-transparent md:block"
          />
          {steps.map((s, k) => (
            <motion.div key={s.t} variants={rise} className="relative text-center">
              <motion.span whileHover={{ rotate: 8, scale: 1.1 }} className={`mx-auto flex size-14 items-center justify-center rounded-full border border-[#E3B341]/60 bg-background ${GOLD_TEXT}`}>
                <s.icon className="size-6" aria-label={`Step ${k + 1}`} />
              </motion.span>
              <h3 className="mt-5 text-xl font-semibold">{s.t}</h3>
              <p className="mx-auto mt-2 max-w-xs leading-relaxed text-muted-foreground">{s.d}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* WHY */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold md:text-4xl">Why people choose ServiceHub</h2>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={view} className="mt-14 grid gap-5 sm:grid-cols-2">
          {reasons.map((r) => (
            <motion.div key={r.t} variants={rise} whileHover={{ y: -6 }}>
              <Card className="h-full transition-colors hover:border-[#E3B341]/60">
                <CardContent className="flex gap-4 p-7">
                  <r.icon className={`mt-1 size-6 shrink-0 ${GOLD_TEXT}`} />
                  <div>
                    <h3 className="text-xl font-semibold">{r.t}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{r.d}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* DEMO */}
      <section id="demo" className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold md:text-4xl">See the app in action</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
          Replace the box below with a screenshot or a short screen recording of your app.
        </p>
        <motion.div ref={demoRef} style={{ scale: demoScale, opacity: demoOpacity }} className="mt-12">
          <Card className="overflow-hidden p-0 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="size-3 rounded-full bg-red-400/70" />
              <span className="size-3 rounded-full bg-yellow-400/70" />
              <span className="size-3 rounded-full bg-green-400/70" />
              <span className="ml-3 text-xs text-muted-foreground">servicehub.app/home</span>
            </div>
            {/* TODO: swap for <video src="/demo.mp4" autoPlay loop muted playsInline /> or <Image src="/demo.png" ... /> */}
            <div className="flex aspect-video items-center justify-center text-muted-foreground">Demo video or screenshot goes here</div>
          </Card>
        </motion.div>
      </section>

      {/* FINAL CTA */}
      <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={view} className="mx-auto max-w-4xl px-6 pb-28 pt-12 text-center">
        <motion.h2 variants={rise} className="text-4xl font-bold md:text-5xl">Something broken at home?</motion.h2>
        <motion.p variants={rise} className="mx-auto mt-5 max-w-md text-lg text-muted-foreground">Book a verified professional now. It takes about a minute.</motion.p>
        <motion.div variants={rise} className="mt-9"><CTAButton href="/home" large>Get Started</CTAButton></motion.div>
      </motion.section>

      {/* FOOTER */}
      <footer className="border-t border-border px-6 py-10">
        <Footer/>
      </footer>
    </main>
  );
}