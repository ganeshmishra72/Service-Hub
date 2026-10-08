// app/admin/live-bookings/page.tsx
"use client";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import LiveBookingMonitor from "@/components/Admin/LiveMonitor/LiveBookingMonitor";

export default function AdminLiveBookingsPage() {
  return (
    <AdminLayout>
      <LiveBookingMonitor />
    </AdminLayout>
  );
}
