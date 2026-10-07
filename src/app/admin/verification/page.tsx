// app/admin/verification/page.tsx
import React from "react";
import KycManagement from "@/components/Admin/Verification/KycManagement";

export const metadata = {
  title: "Provider Verification & KYC Desk | ServiceHub Admin",
  description: "Audit government Aadhaar credentials, trade council licenses, and police verification clearance before enabling partner dispatch.",
};

export default function VerificationPage() {
  return <KycManagement />;
}
