"use client";

import { useRef, useState } from "react";
import { MAX_PHOTOS, readUpload } from "@/lib/photos";
import { newId } from "@/lib/store";
import type { Photo as PhotoData } from "@/lib/types";
import { Photo } from "./photo";

export function PhotoPicker({
  photos,
  onChange,
}: {
  photos: PhotoData[];
  onChange: (change: (photos: PhotoData[]) => PhotoData[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [cover, ...rest] = photos;
  const room = MAX_PHOTOS - photos.length;

  async function add(files: File[]) {
    if (!files.length || busy) return;
    setBusy(true);
    setNote("");
    const added: PhotoData[] = [];
    const unreadable: string[] = [];
    // One at a time: phone photos are large and decoding ten at once can stall.
    for (const file of files.slice(0, room)) {
      try {
        added.push({ id: newId(), src: await readUpload(file), name: file.name });
      } catch {
        unreadable.push(file.name);
      }
    }
    onChange((current) => [...current, ...added].slice(0, MAX_PHOTOS));
    const notes = [];
    if (unreadable.length)
      notes.push(
        `Couldn’t open ${unreadable.join(", ")}. Save as JPG or PNG and add again.`,
      );
    if (files.length > room)
      notes.push(`A listing holds ${MAX_PHOTOS} photos, so the rest were left out.`);
    setNote(notes.join(" "));
    setBusy(false);
  }

  const choose = () => input.current?.click();

  return (
    <section
      aria-label="Photos"
      onDragOver={(event) => {
        event.preventDefault();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        void add([...event.dataTransfer.files]);
      }}
    >
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        data-testid="photo-input"
        onChange={(event) => {
          void add([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />

      {cover ? (
        <div className={`relative aspect-[4/3] bg-paper ${dragging ? "outline-2 outline-navy" : ""}`}>
          <Photo photo={cover} alt="Cover photo" sizes="(min-width: 1024px) 44vw, 100vw" eager />
        </div>
      ) : (
        <button
          type="button"
          onClick={choose}
          disabled={busy}
          className={`flex aspect-[4/3] w-full flex-col items-center justify-center border px-6 text-center transition-colors ${
            dragging ? "border-navy bg-paper" : "border-line bg-white hover:border-edge"
          }`}
        >
          <span className="font-serif text-2xl text-navy">Add photos</span>
          <span className="mt-2 max-w-64 text-sm text-grey">
            Drop them here or choose from your device. Up to {MAX_PHOTOS}; the
            first is the cover.
          </span>
        </button>
      )}

      {cover && (
        <ul className="mt-2 grid grid-cols-4 gap-x-3 gap-y-1">
          {[cover, ...rest].map((photo, i) => (
            <li key={photo.id}>
              <button
                type="button"
                onClick={() =>
                  onChange((all) => [photo, ...all.filter((p) => p.id !== photo.id)])
                }
                aria-label={i === 0 ? `Photo 1, cover` : `Make photo ${i + 1} the cover`}
                aria-pressed={i === 0}
                className={`relative block aspect-[4/3] w-full bg-paper transition-opacity ${
                  i === 0 ? "after:absolute after:inset-0 after:border-2 after:border-navy" : "hover:opacity-80"
                }`}
              >
                <Photo photo={photo} alt="" sizes="160px" />
              </button>
              <span className="flex items-center gap-3 text-xs text-grey">
                {i === 0 && <span className="hidden text-ink sm:inline">Cover</span>}
                <button
                  type="button"
                  className="link py-2"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => onChange((all) => all.filter((p) => p.id !== photo.id))}
                >
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {cover && (
        <div className="mt-3 flex items-baseline justify-between gap-4 text-sm text-grey">
          <span className="tabular-nums">
            {photos.length} of {MAX_PHOTOS} photos
            {photos.length > 1 && ". Select one to make it the cover."}
          </span>
          {room > 0 && (
            <button type="button" onClick={choose} disabled={busy} className="link shrink-0 py-1 text-ink">
              Add more
            </button>
          )}
        </div>
      )}
      <p role="status" className="mt-2 text-sm">
        {busy ? "Preparing photos…" : note}
      </p>
    </section>
  );
}
