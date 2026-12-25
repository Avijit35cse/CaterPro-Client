import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Manager Access Requests",
  description: "Admin manager access approval and rejection.",
};
export default function Page() {
  return <ClientPage />;
}
