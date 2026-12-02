import { SelectAddress } from "@/components/User/request/SelectAddress";
import { AuthGuard } from "@/components/Common/AuthGuard";

export default function SelectAddressPage() {
  return (
    <AuthGuard allowedRoles={["CUSTOMER", "ADMIN"]}>
      <SelectAddress />
    </AuthGuard>
  );
}
