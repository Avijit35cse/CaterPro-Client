import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Manager Payments",
  description: "Read-only payment attempts and verified revenue for your catering bookings.",
};

export default function ManagerPaymentsPage() {
  return <ClientPage />;
}
