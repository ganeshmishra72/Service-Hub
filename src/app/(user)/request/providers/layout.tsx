import { AuthGuard } from "@/components/Common/AuthGuard";
import React from "react";

export default function ProtectedProvidersLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard allowedRoles={["CUSTOMER", "ADMIN"]}>{children}</AuthGuard>;
}
