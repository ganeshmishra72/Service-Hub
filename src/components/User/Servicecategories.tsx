"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiGrid } from "react-icons/fi";
import { fadeUp } from "@/lib/motion-variants";
import { useHorizontalScroll } from "@/hooks/useHorizontalScroll";
import { ScrollArrows } from "@/components/User/shared/ScrollArrows";
import { CategoryCard } from "@/components/User/shared/CategoryCard";
import { useCategories } from "@/hooks/CategoryHook";
import { useServices } from "@/hooks/ServiceHook";

interface ServiceCategoriesProps {
  onSelectCategory?: (id: string) => void;
  embedded?: boolean;
}

export default function ServiceCategories({ onSelectCategory, embedded = false }: ServiceCategoriesProps) {
  const router = useRouter();
  const { scrollerRef, canScrollLeft, canScrollRight, scrollByAmount } = useHorizontalScroll();
  const categoriesQuery = useCategories();
  const servicesQuery = useServices();

  const categories = useMemo(() => {
    const cats = Array.isArray(categoriesQuery.data) ? categoriesQuery.data : [];
    const services = Array.isArray(servicesQuery.data) ? servicesQuery.data : [];
    return cats.map((c) => {
      const count = services.filter((s) => String(s.categoryId) === String(c.id)).length;
      return {
        id: String(c.id),
        name: c.name,
        subtitle: count === 1 ? "1 service" : `${count} services`,
        icon: <FiGrid className="h-6 w-6" />,
      };
    });
  }, [categoriesQuery.data, servicesQuery.data]);

  const handleSelect = (id: string) => {
    if (onSelectCategory) onSelectCategory(id);
    else router.push(`/request/select-service?category=${id}`);
  };

  return (
    <section className={embedded ? "w-full" : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-0"}>
      <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp} className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 lg:text-lg dark:text-neutral-100">Service Categories</h2>
          <p className="text-xs text-neutral-500 lg:text-sm dark:text-neutral-400">Browse all the help you can book</p>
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
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:snap-none lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:pb-0 xl:grid-cols-5"
        >
          {categoriesQuery.isLoading ? (
            <p className="text-sm text-neutral-500">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-sm text-neutral-500">No categories available right now.</p>
          ) : (
          categories.map((cat, i) => (
            <CategoryCard key={cat.id} category={cat as never} index={i + 1} onSelect={() => handleSelect(cat.id)} />
          ))
          )}
        </div>
      </div>
    </section>
  );
}