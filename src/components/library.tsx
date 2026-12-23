"use client";

import Link from "next/link";
import { useState } from "react";
import { listingBrief, mainSize, priceLines, splitAddress } from "@/lib/facts";
import { contactFor, type Settings, useSettings } from "@/lib/settings";
import { useStore } from "@/lib/store";
import {
  DEALS,
  type Listing,
  PART_IDS,
  PROPERTY_TYPES,
  type PropertyType,
} from "@/lib/types";
import { Photo } from "./photo";

const writtenParts = (listing: Listing) =>
  PART_IDS.filter((part) => listing.content[part]).length;

/** Straight to the copy if there is some, otherwise to the details. */
const linkTo = (listing: Listing) =>
  `/listings/${listing.id}${writtenParts(listing) ? "/copy" : ""}`;

function copyStatus(listing: Listing, settings: Settings): string {
  const count = writtenParts(listing);
  if (!count) return "No copy yet";
  const brief = listingBrief(listing, contactFor(settings, listing.facts.agentId));
  if (PART_IDS.some((part) => listing.content[part] && listing.content[part].writtenFrom !== brief))
    return "Copy out of date";
  return count === PART_IDS.length ? "Copy ready to check" : `${count} of ${PART_IDS.length} written`;
}

export function Library() {
  const { ready, listings } = useStore();
  const settings = useSettings();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PropertyType | "">("");

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || type !== "";
  const matches = listings.filter((listing) => {
    const text = `${listing.facts.address} ${listing.facts.highlights} ${listing.facts.zoning}`.toLowerCase();
    return (!type || listing.facts.type === type) && words.every((word) => text.includes(word));
  });
  const lead = ready && !filtering ? listings[0] : undefined;
  const rows = lead ? matches.slice(1) : matches;

  return (
    <>
      <div className="on-navy bg-navy text-white">
        <div className="mx-auto max-w-[84rem] px-5 sm:px-8">
          <div className="flex items-center justify-between gap-4 border-t border-navy-line py-8">
            <h1 className="text-3xl sm:text-4xl">Listings</h1>
            <Link href="/listings/new" className="btn btn-white">
              New listing
            </Link>
          </div>
          {lead && <Lead listing={lead} status={copyStatus(lead, settings)} />}
        </div>
      </div>

      {!ready ? (
        <div className="waiting" role="status" aria-label="Opening your listings" />
      ) : (
        <div className="mx-auto max-w-[84rem] px-5 pt-8 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              className="field sm:max-w-sm"
              placeholder="Search address, zoning, highlights"
              aria-label="Search listings"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="field sm:w-56"
              aria-label="Property type"
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType | "")}
            >
              <option value="">All property types</option>
              {(Object.entries(PROPERTY_TYPES) as [PropertyType, string][]).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
            <p role="status" className="text-sm tabular-nums text-grey sm:ml-auto">
              {filtering
                ? `${matches.length} of ${listings.length} listings`
                : `${listings.length} listings`}
            </p>
          </div>

          {rows.length > 0 ? (
            <div className="sheet mt-5">
              <div
                aria-hidden
                className="hidden grid-cols-[10rem_minmax(0,1fr)_9rem_10rem_11.5rem] gap-x-6 border-b border-line px-6 py-3 text-sm text-grey lg:grid"
              >
                <span className="col-span-2">Property</span>
                <span className="text-right">Size</span>
                <span className="text-right">Price or rate</span>
                <span className="pl-6">Copy</span>
              </div>
              <ul>
                {rows.map((listing) => (
                  <Row key={listing.id} listing={listing} status={copyStatus(listing, settings)} />
                ))}
              </ul>
            </div>
          ) : (
            filtering && (
              <div className="sheet mt-5 px-6 py-14">
                <p className="font-serif text-2xl text-navy">Nothing matches that</p>
                <p className="mt-2 text-grey">
                  Try fewer words or a different property type.
                </p>
                <button
                  className="btn btn-line mt-6"
                  onClick={() => {
                    setSearch("");
                    setType("");
                  }}
                >
                  Show all listings
                </button>
              </div>
            )
          )}
        </div>
      )}
    </>
  );
}

/** The listing worked on most recently gets the big photo. */
function Lead({ listing, status }: { listing: Listing; status: string }) {
  const [street, city] = splitAddress(listing.facts.address);
  const cover = listing.photos[0];
  const facts = [mainSize(listing.facts), ...priceLines(listing.facts)].filter(Boolean);
  return (
    <div className="grid gap-x-12 gap-y-6 pb-10 lg:grid-cols-12 lg:pb-14">
      {cover && (
        <Link href={linkTo(listing)} tabIndex={-1} aria-hidden className="relative block aspect-[4/3] bg-navy-deep sm:aspect-[16/9] lg:col-span-7">
          <Photo photo={cover} alt="" sizes="(min-width: 1024px) 56vw, 100vw" eager />
        </Link>
      )}
      <div className="flex flex-col lg:col-span-5 lg:justify-end">
        {listing.updatedAt > 0 && <p className="mb-3 text-sm text-navy-text">Last worked on</p>}
        <h2 className="text-3xl leading-tight xl:text-4xl">{street}</h2>
        <p className="mt-2 text-navy-text">
          {[city, PROPERTY_TYPES[listing.facts.type]].filter(Boolean).join(". ")}, {DEALS[listing.facts.deal].toLowerCase()}
        </p>
        {facts.length > 0 && (
          <ul className="mt-6 border-t border-navy-line tabular-nums">
            {facts.map((fact) => (
              <li key={fact} className="border-b border-navy-line py-2.5">{fact}</li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href={linkTo(listing)} className="btn btn-white">
            {writtenParts(listing) ? "Open copy" : "Open listing"}
          </Link>
          <span className="text-sm text-navy-text">{status}</span>
        </div>
      </div>
    </div>
  );
}

function Row({ listing, status }: { listing: Listing; status: string }) {
  const [street, city] = splitAddress(listing.facts.address);
  const cover = listing.photos[0];
  const size = mainSize(listing.facts);
  const prices = priceLines(listing.facts);
  return (
    <li className="group relative grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 border-b border-line p-4 transition-colors last:border-b-0 hover:bg-paper sm:px-6 lg:grid-cols-[10rem_minmax(0,1fr)_9rem_10rem_11.5rem] lg:items-center lg:gap-x-6">
      <div className="relative aspect-[4/3] self-start bg-paper lg:self-auto">
        {cover && <Photo photo={cover} alt="" sizes="160px" />}
      </div>
      <div className="min-w-0">
        <h2 className="text-lg leading-snug lg:text-xl">
          <Link href={linkTo(listing)} className="text-navy underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {street}
          </Link>
        </h2>
        <p className="mt-0.5 text-sm text-grey">
          {city && `${city}. `}{PROPERTY_TYPES[listing.facts.type]}, {DEALS[listing.facts.deal].toLowerCase()}
        </p>
        <p className="mt-2 text-sm tabular-nums lg:hidden">
          {[size, ...prices].filter(Boolean).join(", ")}
        </p>
        <p className="mt-1 text-sm text-grey lg:hidden">{status}</p>
      </div>
      <p className="hidden text-right tabular-nums lg:block">
        {size || <span className="text-sm text-quiet">Not given</span>}
      </p>
      <p className="hidden text-right tabular-nums lg:block">
        {prices.length
          ? prices.map((price) => <span key={price} className="block">{price}</span>)
          : <span className="text-sm text-quiet">Not given</span>}
      </p>
      <p className="hidden pl-6 text-sm text-grey lg:block">{status}</p>
    </li>
  );
}
