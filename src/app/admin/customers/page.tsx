// app/admin/customers/page.tsx
import React from "react";
import CustomerManagement from "@/components/Admin/Customers/CustomerManagement";

export const metadata = {
  title: "Customer Management & Accounts | ServiceHub Admin",
  description: "Enterprise CRM, customer spending ledgers, booking histories, and account status management.",
};

export default function CustomersPage() {
  return <CustomerManagement />;
}
