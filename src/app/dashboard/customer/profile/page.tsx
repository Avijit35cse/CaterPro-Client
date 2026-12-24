import type { Metadata } from "next";
import CustomerProfileClientPage from "./client-page";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Customer profile management.",
};

export default function CustomerProfilePage() {
  return <CustomerProfileClientPage />;
}
