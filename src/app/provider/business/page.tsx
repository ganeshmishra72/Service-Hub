import ProviderBusiness from "@/components/Provider/Business/ProviderBusiness";
import React from "react";

export const metadata = {
  title: "Business Management | ServiceHub Provider",
  description: "Manage provider profile, trade skills, service categories, pricing, availability schedule, and travel radius.",
};

export default function BusinessPage() {
  return <ProviderBusiness />;
}
