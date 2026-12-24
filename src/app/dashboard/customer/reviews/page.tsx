import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "My Reviews",
  description: "Submit reviews for completed bookings.",
};
export default function Page() {
  return <ClientPage />;
}