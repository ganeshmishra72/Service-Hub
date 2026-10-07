// app/admin/page.tsx
import React from "react";
import AdminDashboard from "@/components/Admin/Dashboard/AdminDashboard";

export const metadata = {
  title: "Admin Dashboard & Control Center | ServiceHub",
  description: "Executive marketplace operations, live dispatch monitor, revenue analytics, provider fleet health, and compliance verification.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
