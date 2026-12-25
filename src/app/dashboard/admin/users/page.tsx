import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Users",
  description: "Admin customer and manager account management.",
};
export default function Page() {
  return <ClientPage />;
}
