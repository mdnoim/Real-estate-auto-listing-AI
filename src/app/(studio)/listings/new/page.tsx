import type { Metadata } from "next";
import { ListingForm } from "@/components/listing-form";

export const metadata: Metadata = { title: "New listing" };

export default function NewListingPage() {
  return <ListingForm />;
}
