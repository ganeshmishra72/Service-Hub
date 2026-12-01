import React from "react";
import SystemHealthDashboard from "@/components/Admin/Health/SystemHealthDashboard";

export const metadata = {
  title: "System Health & Diagnostics | ServiceHub Admin",
  description: "Live telemetry and status monitoring for all Service HUB microservices, AI engine, and infrastructure.",
};

export default function SystemHealthPage() {
  return <SystemHealthDashboard />;
}
