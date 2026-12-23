"use client";

import { PhotoCheck } from "@/components/photo-check";
import { ListingGate } from "@/components/listing-gate";

export default function PhotoCheckPage() {
  return (
    <ListingGate>
      {(listing) => <PhotoCheck key={listing.id} listing={listing} />}
    </ListingGate>
  );
}
