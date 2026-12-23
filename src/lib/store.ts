"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sampleListings } from "@/data/listings";
import type { Listing } from "./types";

/**
 * Listings live in this browser only. The seven samples come from the data
 * file; saving one stores an edited copy here that takes its place.
 */
const DB = "listing-studio";
const STORE = "listings";

export interface StoreState {
  ready: boolean;
  listings: Listing[];
  /** Set when the browser refuses to save. */
  error: string;
}

const initial: StoreState = { ready: false, listings: sampleListings, error: "" };
let state = initial;
let loading: Promise<void> | undefined;
const listeners = new Set<() => void>();

const setState = (next: Partial<StoreState>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};

let database: Promise<IDBDatabase> | undefined;
function open(): Promise<IDBDatabase> {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

async function load() {
  try {
    const db = await open();
    const saved = await new Promise<Listing[]>((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const savedIds = new Set(saved.map((listing) => listing.id));
    setState({
      ready: true,
      listings: [
        ...saved.sort((a, b) => b.updatedAt - a.updatedAt),
        ...sampleListings.filter((listing) => !savedIds.has(listing.id)),
      ],
    });
  } catch (error) {
    console.error(error);
    setState({
      ready: true,
      error:
        "This browser isn’t letting us save. Your work will be lost when you close the page.",
    });
  }
}

async function persist(listing: Listing) {
  try {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).put(listing);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    if (state.error) setState({ error: "" });
  } catch (error) {
    console.error(error);
    setState({
      error:
        "The last change wasn’t saved. The browser may be out of space: try removing a few photos.",
    });
  }
}

export function saveListing(listing: Listing) {
  const saved = { ...listing, updatedAt: Date.now() };
  setState({
    listings: [saved, ...state.listings.filter((item) => item.id !== saved.id)],
  });
  void persist(saved);
}

/** Applies a change to the latest version, so parallel results don't clash. */
export function updateListing(id: string, change: (listing: Listing) => Listing) {
  const current = state.listings.find((item) => item.id === id);
  if (current) saveListing(change(current));
}

/** Deletes an added listing, or returns a sample to how it shipped. */
export function removeListing(id: string) {
  const original = sampleListings.find((item) => item.id === id);
  const others = state.listings.filter((item) => item.id !== id);
  setState({ listings: original ? [...others, original] : others });
  void open()
    .then((db) => {
      db.transaction(STORE, "readwrite").objectStore(STORE).delete(id);
    })
    .catch((error) => {
      console.error(error);
      setState({ error: "That listing couldn’t be removed from this browser. Reload and try again." });
    });
}

export const isSample = (id: string) =>
  sampleListings.some((item) => item.id === id);

export const newId = () => Math.random().toString(36).slice(2, 10);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function useStore(): StoreState {
  useEffect(() => {
    loading ??= load();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  );
}
