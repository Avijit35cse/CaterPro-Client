import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Manager Transaction Details",
  description: "Read-only payment attempt details for a manager booking.",
};

export default function ManagerTransactionDetailsPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ClientPage params={params} />;
}
