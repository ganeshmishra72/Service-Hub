import ProfilePage from "@/components/User/Profile";
import { AuthGuard } from "@/components/Common/AuthGuard";

export default function Page() {
  return (
    <AuthGuard allowedRoles={["CUSTOMER", "PROVIDER", "ADMIN"]}>
      <ProfilePage />
    </AuthGuard>
  );
}
