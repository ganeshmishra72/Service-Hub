// app/admin/cancellations/page.tsx
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import CancellationManagement from "@/components/Admin/Cancellations/CancellationManagement";

export default function AdminCancellationsPage() {
  return (
    <AdminLayout>
      <CancellationManagement />
    </AdminLayout>
  );
}
