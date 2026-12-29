import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Booking Details",
  description: "Admin booking details, event information, payment attempts, reported issues, and internal handling notes.",
};

export default function AdminBookingDetailsPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ClientPage params={params} />;
}
