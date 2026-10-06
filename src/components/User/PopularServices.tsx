"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { SERVICES } from "@/lib/services-data";
import { fadeUp } from "@/lib/motion-variants";
import { useHorizontalScroll } from "@/hooks/useHorizontalScroll";
import { ScrollArrows } from "@/components/User/shared/ScrollArrows";
import { ServiceCard } from "@/components/User/shared/ServiceCard";

interface PopularServicesProps {
  onSelectService?: (id: string) => void;
  embedded?: boolean;
}

export default function PopularServices({ onSelectService, embedded = false }: PopularServicesProps) {
  const router = useRouter();
  const { scrollerRef, canScrollLeft, canScrollRight, scrollByAmount } = useHorizontalScroll();
  const popular = SERVICES.filter((s) => s.popular);

  const handleSelect = (id: string) => {
    if (onSelectService) onSelectService(id);
    else router.push(`/services/${id}`);
  };

  return (
    <section className={embedded ? "w-full" : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-0"}>
      <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp} className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 lg:text-lg dark:text-neutral-100">Popular Services</h2>
          <p className="text-xs text-neutral-500 lg:text-sm dark:text-neutral-400">Most booked by customers near you</p>
        </div>

        <ScrollArrows
          canScrollLeft={canScrollLeft}
          canScrollRight={canScrollRight}
          onLeft={() => scrollByAmount("left")}
          onRight={() => scrollByAmount("right")}
        />
      </motion.div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-8 bg-gradient-to-r from-white to-transparent dark:from-neutral-950 lg:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-8 bg-gradient-to-l from-white to-transparent dark:from-neutral-950 lg:hidden" />

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:snap-none lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:pb-0"
        >
          {popular.map((svc, i) => (
            <ServiceCard key={svc.id} service={svc} index={i + 1} variant="compact" onSelect={() => handleSelect(svc.id)} />
          ))}
        </div>
      </div>
    </section>
  );
}