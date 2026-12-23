"use client";

import Link from "next/link";
import { useState } from "react";
import { postJson } from "@/lib/api";
import { splitAddress } from "@/lib/facts";
import { toCheckSize } from "@/lib/photos";
import { contactFor, useSettings } from "@/lib/settings";
import { newId, updateListing } from "@/lib/store";
import type { Feature, Listing } from "@/lib/types";
import { Photo } from "./photo";
import { Band, overBand, pageGrid } from "./steps";

interface Suggestion {
  text: string;
  photos: number[];
  conflict: string;
}

export function PhotoCheck({ listing }: { listing: Listing }) {
  const { photos, features, checkedPhotoIds } = listing;
  const settings = useSettings();
  const [shownId, setShownId] = useState(photos[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");

  const shown = photos.find((photo) => photo.id === shownId) ?? photos[0];
  const checked = photos.length > 0 && photos.every((p) => checkedPhotoIds.includes(p.id));
  const confirmed = features.filter((feature) => feature.confirmed).length;

  const setFeatures = (change: (features: Feature[]) => Feature[]) =>
    updateListing(listing.id, (l) => ({ ...l, features: change(l.features) }));
  const patch = (id: string, change: Partial<Feature>) =>
    setFeatures((all) => all.map((f) => (f.id === id ? { ...f, ...change } : f)));

  async function check() {
    setBusy(true);
    setError("");
    const sent = photos.map((photo) => photo.id);
    try {
      const images = await Promise.all(photos.map((photo) => toCheckSize(photo.src)));
      const result = await postJson<{ features: Suggestion[] }>("/api/photos", {
        facts: listing.facts,
        contact: contactFor(settings, listing.facts.agentId),
        photos: images,
      });
      updateListing(listing.id, (current) => {
        // Keep what the agent confirmed or typed, replace the rest.
        const kept = current.features.filter((f) => f.confirmed || !f.photoIds.length);
        const known = new Set(kept.map((f) => f.text.toLowerCase()));
        return {
          ...current,
          checkedPhotoIds: sent,
          features: [
            ...kept,
            ...result.features
              .filter((item) => !known.has(item.text.toLowerCase()))
              .map((item) => ({
                id: newId(),
                text: item.text,
                photoIds: item.photos.map((n) => sent[n - 1]),
                conflict: item.conflict,
                confirmed: false,
              })),
          ],
        };
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The photo check didn’t work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function addOwn() {
    const text = draft.trim();
    if (!text) return;
    setFeatures((all) => [
      ...all,
      { id: newId(), text, photoIds: [], conflict: "", confirmed: true },
    ]);
    setDraft("");
  }

  const photoNumbers = (feature: Feature) =>
    feature.photoIds
      .map((id) => photos.findIndex((photo) => photo.id === id) + 1)
      .filter((n) => n > 0)
      .sort((a, b) => a - b);

  return (
    <>
      <Band current="photos" id={listing.id}>
        <h1 className="text-3xl sm:text-4xl">What do the photos show?</h1>
        <p className="mt-3 max-w-lg text-navy-text">
          Tick what’s right at {splitAddress(listing.facts.address)[0]} and fix
          the wording. Only ticked features go into the copy.
        </p>
      </Band>
      <div className={pageGrid}>
        <div className={`lg:col-span-6 ${overBand}`}>
          <div className="lg:sticky lg:top-8">
            {shown ? (
              <>
                <div className="relative aspect-[4/3] bg-paper">
                  <Photo
                    photo={shown}
                    alt={`Photo ${photos.indexOf(shown) + 1} of ${listing.facts.address}`}
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    eager
                  />
                </div>
                {busy && <div className="waiting" />}
                {photos.length > 1 && (
                  <ul className="mt-2 grid grid-cols-5 gap-3 sm:grid-cols-6">
                    {photos.map((photo, i) => (
                      <li key={photo.id}>
                        <button
                          type="button"
                          onClick={() => setShownId(photo.id)}
                          aria-pressed={photo === shown}
                          aria-label={`Show photo ${i + 1}`}
                          className={`relative block aspect-[4/3] w-full bg-paper transition-opacity ${
                            photo === shown ? "after:absolute after:inset-0 after:border-2 after:border-navy" : "hover:opacity-80"
                          }`}
                        >
                          <Photo photo={photo} alt="" sizes="110px" />
                        </button>
                        <span className="text-xs tabular-nums text-grey">{i + 1}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center border border-line bg-white px-6 text-center">
                <p className="font-serif text-2xl">No photos on this listing</p>
                <p className="mt-2 text-sm text-grey">
                  <Link href={`/listings/${listing.id}`} className="link text-ink">Add photos</Link>{" "}
                  or type the features yourself.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="sheet px-5 py-7 sm:px-8 lg:col-span-6 lg:mt-8">

          {photos.length > 0 && !checked && (
            <div className="mb-7">
              <button className="btn btn-main w-full sm:w-auto" onClick={check} disabled={busy}>
                {busy
                  ? "Looking at the photos…"
                  : checkedPhotoIds.length
                    ? "Check the new photos"
                    : `Check ${photos.length === 1 ? "the photo" : `${photos.length} photos`}`}
              </button>
            </div>
          )}
          {error && <p role="alert" className="mb-7 border border-ink p-4 text-sm">{error}</p>}

          {features.length > 0 && (
            <ul>
              {features.map((feature) => {
                const seenIn = photoNumbers(feature);
                return (
                  <li key={feature.id} className="border-b border-line py-3 first:pt-0">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="size-5 shrink-0 cursor-pointer accent-navy"
                        checked={feature.confirmed}
                        aria-label={`Use “${feature.text}”`}
                        onChange={(e) => patch(feature.id, { confirmed: e.target.checked })}
                      />
                      <input
                        className={`min-h-9 min-w-0 flex-1 border-b border-transparent bg-transparent text-base transition-colors hover:border-edge focus:border-navy focus:outline-none ${feature.confirmed ? "" : "text-grey"}`}
                        value={feature.text}
                        maxLength={200}
                        aria-label="Feature wording"
                        onChange={(e) => patch(feature.id, { text: e.target.value })}
                      />
                      <button
                        className="link shrink-0 py-2 text-xs text-grey"
                        aria-label={`Remove “${feature.text}”`}
                        onClick={() => setFeatures((all) => all.filter((f) => f.id !== feature.id))}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="pl-8 text-sm text-grey">
                      {seenIn.length > 0 ? (
                        <>
                          Seen in photo{" "}
                          {seenIn.map((n, i) => (
                            <span key={n}>
                              {i > 0 && ", "}
                              <button className="link px-0.5 py-1 tabular-nums" onClick={() => setShownId(photos[n - 1].id)}>
                                {n}
                              </button>
                            </span>
                          ))}
                        </>
                      ) : (
                        feature.photoIds.length === 0 ? "Added by you" : "Its photo was removed"
                      )}
                    </div>
                    {feature.conflict && (
                      <p className="mt-1 pl-8 text-sm">
                        <strong className="font-medium">Doesn’t match your details.</strong>{" "}
                        {feature.conflict}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {checked && features.length === 0 && (
            <p className="border-y border-line py-5 text-grey">
              Nothing stood out in {photos.length === 1 ? "this photo" : "these photos"}.
              Add anything worth mentioning below.
            </p>
          )}

          <form
            className="mt-6"
            onSubmit={(event) => {
              event.preventDefault();
              addOwn();
            }}
          >
            <label htmlFor="own-feature" className="mb-1.5 block text-sm font-medium">
              Add your own
            </label>
            <div className="flex">
              <input
                id="own-feature"
                className="field"
                placeholder="High ceilings"
                maxLength={200}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button className="btn btn-line -ml-px" disabled={!draft.trim()}>Add</button>
            </div>
          </form>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-6">
            <Link
              href={`/listings/${listing.id}/copy`}
              className={`btn w-full sm:w-auto ${checked || !photos.length || confirmed ? "btn-main" : "btn-line"}`}
            >
              Continue to copy
            </Link>
            <p className="text-sm tabular-nums text-grey">
              {confirmed === 0 ? "No features ticked" : `${confirmed} feature${confirmed === 1 ? "" : "s"} ticked`}
            </p>
            {checked && (
              <button className="link py-2 text-sm text-grey" onClick={check} disabled={busy}>
                {busy ? "Looking at the photos…" : "Check photos again"}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
