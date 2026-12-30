import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "My Wishlist",
  description: "Saved catering packages for your future events.",
};

export default function CustomerWishlistPage() {
  return <ClientPage />;
}
