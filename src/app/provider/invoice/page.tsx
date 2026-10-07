import ProviderInvoice from "@/components/Provider/Invoice/ProviderInvoice";
import React from "react";

export const metadata = {
  title: "Invoice Generation & Management | ServiceHub Provider",
  description: "Generate, preview, print, and send itemized professional invoices for service jobs.",
};

export default function InvoicePage() {
  return <ProviderInvoice />;
}
