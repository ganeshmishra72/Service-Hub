// app/admin/providers/page.tsx
import React from "react";
import ProviderManagement from "@/components/Admin/Providers/ProviderManagement";

export const metadata = {
  title: "Provider Fleet Management | ServiceHub Admin",
  description: "Manage technician performance, verified trade specialties, live dispatch availability, and payout settings.",
};

export default function ProvidersPage() {
  return <ProviderManagement />;
}
