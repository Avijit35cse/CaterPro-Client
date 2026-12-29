import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Admin Testimonials",
  description: "Admin review moderation and explicit testimonial publication.",
};

export default function Page() {
  return <ClientPage />;
}
