// app/admin/dashboard/page.tsx
import React from "react";
import AdminDashboard from "@/components/Admin/Dashboard/AdminDashboard";

export const metadata = {
  title: "Admin Dashboard Overview | ServiceHub",
  description: "Executive marketplace overview and analytics.",
};

export default function AdminDashboardPage() {
  return <AdminDashboard />;
}
