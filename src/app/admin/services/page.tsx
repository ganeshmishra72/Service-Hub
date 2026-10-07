// app/admin/services/page.tsx
import React from "react";
import ServicesManagement from "@/components/Admin/Services/ServicesManagement";

export const metadata = {
  title: "Service Catalog & Pricing Management | ServiceHub Admin",
  description: "Manage base quotes, categories, instant on-demand toggles, and partner allocation per service SKU.",
};

export default function ServicesPage() {
  return <ServicesManagement />;
}
