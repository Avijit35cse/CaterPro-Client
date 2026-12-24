import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Manager Dashboard",
  description: "Catering manager operational and revenue summary.",
};
export default function Page() {
  return <ClientPage />;
}