import React from "react";
import ServiceCategoryLanding from "@/components/User/ServiceCategoryLanding";

export default async function ServiceSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ServiceCategoryLanding slug={slug} />;
}
