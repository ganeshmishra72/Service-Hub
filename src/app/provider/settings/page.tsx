import ProviderSettings from "@/components/Provider/Settings/ProviderSettings";
import React from "react";

export const metadata = {
  title: "Provider Settings & Account Preferences | ServiceHub",
  description: "Account details, notifications, privacy, security, payout bank accounts, working hours, and theme settings.",
};

export default function SettingsPage() {
  return <ProviderSettings />;
}
