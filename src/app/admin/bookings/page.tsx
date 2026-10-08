// app/admin/bookings/page.tsx
"use client";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import BookingManagementView from "@/components/Admin/Bookings/BookingManagementView";

export default function AdminBookingsPage() {
  return (
    <AdminLayout>
      <BookingManagementView />
    </AdminLayout>
  );
}
