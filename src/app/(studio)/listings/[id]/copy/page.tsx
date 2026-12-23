"use client";

import { CopyDesk } from "@/components/copy-desk";
import { ListingGate } from "@/components/listing-gate";

export default function CopyPage() {
  return (
    <ListingGate>
      {(listing) => <CopyDesk key={listing.id} listing={listing} />}
    </ListingGate>
  );
}
