import type { Metadata } from "next";
import { Library } from "@/components/library";

export const metadata: Metadata = { title: "Listings" };

export default function ListingsPage() {
  return <Library />;
}
