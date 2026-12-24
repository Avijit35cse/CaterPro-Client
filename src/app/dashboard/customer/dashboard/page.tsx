import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description: "Customer booking and payment summary.",
};
export default function Page() {
  return <ClientPage />;
}