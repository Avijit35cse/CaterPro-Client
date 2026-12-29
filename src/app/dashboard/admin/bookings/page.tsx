import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Bookings",
  description: "Platform-wide admin booking oversight, reported booking issues, and transaction monitoring.",
};
export default function Page() {
  return <ClientPage />;
}
