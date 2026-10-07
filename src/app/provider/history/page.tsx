import ProviderJobHistory from "@/components/Provider/Jobs/ProviderJobHistory";
import React from "react";

export const metadata = {
  title: "Job History & Work Records | ServiceHub Provider",
  description: "View completed and cancelled service jobs, customer feedback, and job details.",
};

export default function HistoryPage() {
  return <ProviderJobHistory />;
}
