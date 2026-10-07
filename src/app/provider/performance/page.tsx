import ProviderPerformance from "@/components/Provider/Performance/ProviderPerformance";
import React from "react";

export const metadata = {
  title: "Provider Performance & Metrics | ServiceHub",
  description: "Monitor your completion rates, arrival punctuality, response time, and tier rank.",
};

export default function PerformancePage() {
  return <ProviderPerformance />;
}
