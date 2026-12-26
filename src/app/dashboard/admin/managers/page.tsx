import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Managers",
  description: "Admin catering manager directory, activation, and role management.",
};

export default function AdminManagersPage() {
  return <ClientPage />;
}
