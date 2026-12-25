import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Platform-wide administration summary.",
};
export default function Page() {
  return <ClientPage />;
}
