"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import type { Listing } from "@/lib/types";

/** Finds the listing in the URL, or explains why it can't be shown. */
export function ListingGate({
  children,
}: {
  children: (listing: Listing) => ReactNode;
}) {
  const { id } = useParams<{ id: string }>();
  const { ready, listings } = useStore();
  const listing = listings.find((item) => item.id === id);

  if (!ready) return <div className="waiting" role="status" aria-label="Opening listing" />;
  if (!listing)
    return (
      <div className="mx-auto max-w-[84rem] px-5 py-24 sm:px-8 [&>*]:max-w-md">
        <h1 className="text-3xl">This listing isn’t in this browser</h1>
        <p className="mt-3 text-grey">
          Listings are saved on the device they were entered on. It may have been
          added on another computer, or the browser’s data was cleared.
        </p>
        <Link href="/listings/new" className="btn btn-main mt-8 w-fit">
          Start a new listing
        </Link>
      </div>
    );
  return children(listing);
}
