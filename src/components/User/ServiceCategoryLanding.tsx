"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { FiArrowRight, FiCheckCircle, FiShield, FiTool } from "react-icons/fi";
import InfoPageShell from "@/components/User/InfoPageShell";
import { useCategories } from "@/hooks/CategoryHook";
import { useServices } from "@/hooks/ServiceHook";

const CATEGORY_METADATA: Record<
  string,
  { title: string; subtitle: string; highlights: string[]; matchTerms: string[] }
> = {
  plumbing: {
    title: "Plumbing Services",
    subtitle: "Leak repairs, pipe replacements, tap & fixture installation, and drainage support.",
    highlights: [
      "Verified local plumbers matched by GPS coverage radius",
      "Photo diagnosis support for pipe leaks and fixture damage",
      "Transparent upfront pricing before dispatch",
    ],
    matchTerms: ["plumb", "pipe", "leak", "water", "drain"],
  },
  electrical: {
    title: "Electrical Services",
    subtitle: "Switchboard repairs, wiring diagnostics, socket replacements, and appliance circuits.",
    highlights: [
      "Safety-checked electrical professionals",
      "Rapid fault diagnosis for sparks, tripped breakers, or wiring faults",
      "Live job tracking and verified invoice receipts",
    ],
    matchTerms: ["electr", "wire", "switch", "socket", "power"],
  },
  "ac-repair": {
    title: "AC & Appliance Repair",
    subtitle: "Split & window AC servicing, gas refills, cooling diagnostics, and seasonal tune-ups.",
    highlights: [
      "Preventive servicing, filter cleaning, and cooling inspections",
      "Clear job status milestones from arrival to completion",
      "Dedicated support and customer ratings",
    ],
    matchTerms: ["ac", "air", "cool", "appliance", "hvac", "fridge"],
  },
  cleaning: {
    title: "Home Cleaning Services",
    subtitle: "Deep home sanitization, kitchen degreasing, bathroom detailing, and sofa cleaning.",
    highlights: [
      "Room-by-room cleaning checklists with trained specialists",
      "Flexible scheduled slots matched to your saved address",
      "Safe digital checkout with PDF invoices",
    ],
    matchTerms: ["clean", "sanitiz", "wash", "pest", "deep"],
  },
  carpentry: {
    title: "Carpentry & Furniture Repair",
    subtitle: "Door hinges, wooden locks, furniture assembly, and cabinet restoration.",
    highlights: [
      "Skilled carpenters for structural and finish repairs",
      "AI photo triage to estimate urgency before booking",
      "Verified customer reviews for every provider",
    ],
    matchTerms: ["carpent", "wood", "door", "furniture", "window"],
  },
};

export default function ServiceCategoryLanding({ slug }: { slug: string }) {
  const normalizedSlug = slug.toLowerCase();
  const meta = CATEGORY_METADATA[normalizedSlug] ?? {
    title: `${slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())} Services`,
    subtitle: "Browse verified local ServiceHub professionals and book online in minutes.",
    highlights: [
      "Nearby providers matched accurately to your address",
      "Real-time tracking, secure Razorpay checkout, and PDF invoices",
    ],
    matchTerms: [normalizedSlug.replaceAll("-", " ")],
  };

  const { data: categories = [], isLoading: catsLoading } = useCategories();
  const { data: services = [], isLoading: svcsLoading } = useServices();

  const matchingCategories = useMemo(
    () =>
      categories.filter((c) =>
        meta.matchTerms.some((term) => c.name.toLowerCase().includes(term))
      ),
    [categories, meta.matchTerms]
  );

  const matchingServices = useMemo(() => {
    const catIds = new Set(matchingCategories.map((c) => c.id));
    return services.filter(
      (s) =>
        catIds.has(s.categoryId) ||
        meta.matchTerms.some((term) => s.name.toLowerCase().includes(term))
    );
  }, [services, matchingCategories, meta.matchTerms]);

  const primaryCategoryId = matchingCategories[0]?.id;
  const bookHref = primaryCategoryId
    ? `/request/select-service?categoryId=${encodeURIComponent(primaryCategoryId)}`
    : "/request/select-service";

  return (
    <InfoPageShell
      eyebrow="ServiceHub Catalog"
      title={meta.title}
      subtitle={meta.subtitle}
      ctaHref={bookHref}
      ctaLabel="Book This Service"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {meta.highlights.map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-[#E4E1D6] bg-[#F5F6F1]/60 p-4 dark:border-neutral-800 dark:bg-neutral-800/40"
          >
            <FiCheckCircle className="mb-2 h-4 w-4 text-[#1F5C4E] dark:text-[#C89B3C]" />
            <p className="text-xs font-medium text-[#14201A] dark:text-neutral-200">{item}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3 pt-2">
        <h2 className="font-serif text-xl font-semibold text-[#14201A] dark:text-white">
          Available Services in Our Live Catalog
        </h2>
        {catsLoading || svcsLoading ? (
          <p className="text-xs text-neutral-500">Loading catalog services…</p>
        ) : matchingServices.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {matchingServices.map((svc) => (
              <Link
                key={svc.id}
                href={`/request/select-service?serviceId=${encodeURIComponent(svc.id)}`}
                className="flex items-center justify-between rounded-2xl border border-[#E4E1D6] bg-white p-4 transition hover:border-[#1F5C4E] dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div>
                  <p className="font-semibold text-[#14201A] dark:text-white">{svc.name}</p>
                  {svc.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#5B6961] dark:text-neutral-400">
                      {svc.description}
                    </p>
                  )}
                </div>
                <FiArrowRight className="h-4 w-4 shrink-0 text-[#1F5C4E]" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#E4E1D6] p-5 text-xs text-[#5B6961] dark:border-neutral-800 dark:text-neutral-400">
            <FiTool className="mb-1.5 h-4 w-4 text-[#1F5C4E]" />
            Explore all active categories in our{" "}
            <Link href="/request/select-service" className="font-semibold text-[#1F5C4E] underline">
              live service booking flow
            </Link>{" "}
            or upload a photo for{" "}
            <Link href="/request/describe-problem" className="font-semibold text-[#1F5C4E] underline">
              AI diagnosis
            </Link>
            .
          </div>
        )}
      </section>

      <div className="flex items-center gap-2 rounded-2xl border border-[#E4E1D6] bg-[#FBF3DE]/50 p-4 text-xs dark:border-neutral-800 dark:bg-[#B8860B]/10">
        <FiShield className="h-4 w-4 shrink-0 text-[#8C6A1D] dark:text-[#E3B341]" />
        <span>
          Every provider on ServiceHub completes identity/KYC verification before accepting live jobs.
        </span>
      </div>
    </InfoPageShell>
  );
}
