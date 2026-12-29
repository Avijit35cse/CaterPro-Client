import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Customer Details",
  description: "Admin customer profile and booking summary.",
};

export default function AdminCustomerDetailsPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ClientPage params={params} />;
}
