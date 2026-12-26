import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Payment history",
  description: "Customer payment attempt history.",
};

export default function Page() {
  return <ClientPage />;
}
