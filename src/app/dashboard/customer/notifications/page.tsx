import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Customer in-app notification history.",
};
export default function Page() {
  return <ClientPage />;
}