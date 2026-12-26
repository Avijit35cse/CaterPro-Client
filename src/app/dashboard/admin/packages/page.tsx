import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Packages",
  description: "Platform-wide admin package oversight.",
};

export default function AdminPackagesPage() {
  return <ClientPage />;
}
