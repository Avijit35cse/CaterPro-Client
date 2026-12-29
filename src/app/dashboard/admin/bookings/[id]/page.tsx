import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Booking Details",
  description: "Read-only Admin booking details, event information, and payment attempts.",
};

export default function AdminBookingDetailsPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ClientPage params={params} />;
}
