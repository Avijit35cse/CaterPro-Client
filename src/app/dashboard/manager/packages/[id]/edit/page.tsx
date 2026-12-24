import type { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Edit Package",
  description: "Edit or safely delete a catering package.",
};
export default function Page({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ClientPage params={params} />;
}