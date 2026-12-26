import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Transactions",
  description: "Read-only platform payment-attempt monitoring.",
};

export default function AdminTransactionsPage() {
  return <ClientPage />;
}
