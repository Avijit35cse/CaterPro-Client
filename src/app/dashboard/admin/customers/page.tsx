import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Customers",
  description: "Admin customer account directory and role management.",
};

export default function AdminCustomersPage() {
  return <ClientPage />;
}
