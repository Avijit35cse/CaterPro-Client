import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "My Packages",
  description: "Catering manager package catalog.",
};
export default function Page() {
  return <ClientPage />;
}