import { MyBookings } from "@/components/User/MyBookings";
import { AuthGuard } from "@/components/Common/AuthGuard";

export default function BookingsPage() {
  return (
    <AuthGuard allowedRoles={["CUSTOMER", "ADMIN"]}>
      <MyBookings />
    </AuthGuard>
  );
}
