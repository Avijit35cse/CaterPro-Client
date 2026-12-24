import type { Metadata } from "next";
import ManagerProfileClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Business Profile",
  description: "Catering manager personal and business profile.",
};

export default function ManagerProfilePage() {
  return <ManagerProfileClientPage />;
}
