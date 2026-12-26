import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Manager Events",
  description: "Confirmed events assigned to your catering packages.",
};

export default function ManagerEventsPage() {
  return <ClientPage />;
}
