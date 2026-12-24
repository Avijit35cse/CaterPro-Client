import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "My Bookings",
  description: "Customer booking list.",
};
export default function Page() {
  return <ClientPage />;
}