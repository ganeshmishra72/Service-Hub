// app/provider/status-flow/page.tsx
import React from "react";
import ProviderStatusFlowPageClient from "./ProviderStatusFlowPageClient";

export const metadata = {
  title: "Provider Job Status Flow & Lifecycle | ServiceHub",
  description: "Complete 9-stage job lifecycle management, real-time status transitions, and state previews.",
};

export default function StatusFlowPage() {
  return <ProviderStatusFlowPageClient />;
}
