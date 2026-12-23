"use client";

import { ListingForm } from "@/components/listing-form";
import { ListingGate } from "@/components/listing-gate";

export default function EditListingPage() {
  return (
    <ListingGate>
      {(listing) => <ListingForm key={listing.id} listing={listing} />}
    </ListingGate>
  );
}
