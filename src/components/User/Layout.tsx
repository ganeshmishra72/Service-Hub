import type { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";


export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-neutral-950">
      <Navbar />

      <main className="flex-1">{children}</main>

      <Footer />

      {/* Reserves space so the fixed mobile bottom tab bar (in Navbar)
          never overlaps the end of the footer on small screens. */}
      <div className="h-16 md:hidden" aria-hidden="true" />
    </div>
  );
}