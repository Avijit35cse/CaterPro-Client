import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Transaction Details",
  description: "Read-only Admin payment-attempt details and verification metadata.",
};

export default function AdminTransactionDetailsPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ClientPage params={params} />;
}
