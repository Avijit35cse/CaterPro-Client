import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Categories",
  description: "Admin catering category management.",
};
export default function Page() {
  return <ClientPage />;
}
