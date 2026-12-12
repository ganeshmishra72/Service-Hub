import Link from "next/link";
import Footer from "@/components/User/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F1] text-[#14201A] dark:bg-neutral-950 dark:text-neutral-100">
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <span className="rounded-full border border-[#C89B3C]/40 bg-[#FBF3DE] px-3 py-1 text-xs font-semibold text-[#8C6A1D] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
          404 • Page Not Found
        </span>
        <h1 className="mt-4 font-serif text-4xl font-semibold text-[#14201A] dark:text-white">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm text-[#5B6961] dark:text-neutral-400">
          The route you requested does not exist or may have moved. Browse available services or return home.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-[#1F5C4E] px-5 py-2.5 text-sm font-medium text-[#F5F6F1] hover:bg-[#1A4E42]"
          >
            Go to Homepage
          </Link>
          <Link
            href="/search-service"
            className="rounded-xl border border-[#E4E1D6] bg-white px-5 py-2.5 text-sm font-medium text-[#14201A] hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
          >
            Browse Services
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
