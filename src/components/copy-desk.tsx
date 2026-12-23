"use client";

import Link from "next/link";
import { type KeyboardEvent, useState } from "react";
import { postJson } from "@/lib/api";
import { checkDraft } from "@/lib/checks";
import { confirmedFeatures, factRows, isResidential, listingBrief, splitAddress } from "@/lib/facts";
import { contactFor, useSettings } from "@/lib/settings";
import { updateListing } from "@/lib/store";
import {
  type Listing,
  PART_IDS,
  type PartContent,
  type PartId,
  PARTS,
  type Tone,
  TONES,
} from "@/lib/types";
import { CopyField } from "./copy-field";
import { Photo } from "./photo";
import { Band, overBand, pageGrid } from "./steps";

const FIELD_NAMES: Record<PartId, Record<string, string>> = {
  description: { title: "Title", short: "Short description", long: "Long description" },
  sites: { headline: "Headline", overview: "Overview", highlights: "Highlights" },
  flyer: { headline: "Headline", bullets: "Bullet points" },
  social: { linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", hashtags: "Hashtags" },
  email: { subject: "Subject", body: "Message" },
  text: { message: "Message" },
};

export function CopyDesk({ listing }: { listing: Listing }) {
  const written = PART_IDS.filter((part) => listing.content[part]);
  const [tab, setTab] = useState<PartId>("description");
  const [tone, setTone] = useState<Tone>(listing.content.description?.tone ?? "professional");
  const [writing, setWriting] = useState<PartId[]>([]);
  const [errors, setErrors] = useState<Partial<Record<PartId, string>>>({});
  const [previous, setPrevious] = useState<Partial<Record<PartId, PartContent>>>({});

  const settings = useSettings();
  const contact = contactFor(settings, listing.facts.agentId);
  const brief = listingBrief(listing, contact);
  const content = listing.content[tab];
  const busy = writing.includes(tab);
  const started = written.length > 0 || writing.length > 0 || Object.keys(errors).length > 0;

  async function write(part: PartId) {
    const before = listing.content[part];
    setWriting((all) => [...all, part]);
    setErrors((all) => ({ ...all, [part]: undefined }));
    try {
      const { fields } = await postJson<{ fields: Record<string, string> }>("/api/generate", {
        part,
        tone,
        facts: listing.facts,
        features: confirmedFeatures(listing),
        contact,
        rules: settings.rules,
      });
      updateListing(listing.id, (l) => ({
        ...l,
        content: { ...l.content, [part]: { fields, tone, writtenFrom: brief, edited: false } },
      }));
      if (before) setPrevious((all) => ({ ...all, [part]: before }));
    } catch (cause) {
      setErrors((all) => ({
        ...all,
        [part]: cause instanceof Error ? cause.message : "Something went wrong. Try again.",
      }));
    } finally {
      setWriting((all) => all.filter((item) => item !== part));
    }
  }

  const saveField = (part: PartId, key: string, value: string) =>
    updateListing(listing.id, (l) => {
      const current = l.content[part];
      if (!current) return l;
      return {
        ...l,
        content: {
          ...l.content,
          [part]: { ...current, edited: true, fields: { ...current.fields, [key]: value } },
        },
      };
    });

  function restore(part: PartId) {
    const older = previous[part];
    if (!older) return;
    updateListing(listing.id, (l) => ({ ...l, content: { ...l.content, [part]: older } }));
    setPrevious((all) => ({ ...all, [part]: undefined }));
  }

  function onTabKey(event: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = PART_IDS[(PART_IDS.indexOf(tab) + move + PART_IDS.length) % PART_IDS.length];
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  const [street, city] = splitAddress(listing.facts.address);
  const cover = listing.photos[0];

  return (
    <>
      <Band current="copy" id={listing.id} wide>
        <h1 className="text-3xl sm:text-4xl">{street}</h1>
        {city && <p className="mt-3 text-navy-text">{city}</p>}
      </Band>
      <div className={pageGrid}>
        <aside className={`lg:col-span-4 ${cover ? overBand : "lg:mt-8"}`}>
          <div className="lg:sticky lg:top-8">
            {cover && (
              <div className="relative aspect-[2/1] bg-paper lg:aspect-[4/3]">
                <Photo photo={cover} alt={listing.facts.address} sizes="(min-width: 1024px) 32vw, 100vw" eager />
              </div>
            )}
            <div className="mt-5 hidden lg:block">
              <Facts listing={listing} />
            </div>
            <details className="mt-3 border-b border-line lg:hidden">
              <summary className="py-3 text-sm font-medium">Listing details</summary>
              <div className="pb-4">
                <Facts listing={listing} />
              </div>
            </details>
          </div>
        </aside>

        <div className="sheet min-w-0 px-5 py-7 sm:px-8 lg:col-span-8 lg:mt-8">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <ToneChoice tone={tone} onChange={setTone} />
            {started && writing.length === 0 && (
              <button
                className="link py-2 text-sm"
                onClick={() => PART_IDS.forEach((part) => void write(part))}
              >
                {written.length ? "Rewrite every tab" : "Try all again"}
              </button>
            )}
          </div>

          {!started ? (
            <div className="mt-8 border-t border-line pt-8">
              <p className="max-w-md font-serif text-2xl leading-snug text-navy">
                Nothing written yet. One pass covers the description, listing
                sites, flyer, social posts, email and text.
              </p>
              <button className="btn btn-main mt-7 w-full sm:w-auto" onClick={() => PART_IDS.forEach((part) => void write(part))}>
                Write the copy
              </button>
              <p className="mt-4 text-sm text-grey">
                Usually takes under a minute. You check it, copy it and post it yourself.
              </p>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Copy for"
                onKeyDown={onTabKey}
                className="-mx-5 mt-8 flex gap-7 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] sm:mx-0 sm:px-0"
              >
                {PART_IDS.map((part) => (
                  <button
                    key={part}
                    id={`tab-${part}`}
                    role="tab"
                    aria-selected={part === tab}
                    aria-controls="copy-panel"
                    tabIndex={part === tab ? 0 : -1}
                    onClick={(e) => {
                      setTab(part);
                      e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                    }}
                    className={`shrink-0 border-b-2 py-3 whitespace-nowrap transition-colors focus-visible:-outline-offset-2 ${
                      part === tab
                        ? "border-navy font-medium text-navy"
                        : "border-transparent text-grey hover:border-line hover:text-ink"
                    }`}
                  >
                    {PARTS[part]}
                  </button>
                ))}
              </div>

              <div id="copy-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={-1}>
                {busy && <div className="waiting -mt-px" />}
                <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 border-b border-line py-2 text-sm text-grey">
                  <p role="status">
                    {busy
                      ? "Writing…"
                      : content
                        ? `${TONES[content.tone]} tone${content.edited ? ", edited by you" : ""}`
                        : "Not written yet"}
                  </p>
                  {!busy && (
                    <div className="flex gap-5">
                      {previous[tab] && (
                        <button className="link py-2" onClick={() => restore(tab)}>Undo rewrite</button>
                      )}
                      <button className="link py-2 text-ink" onClick={() => void write(tab)}>
                        {content
                          ? content.tone === tone
                            ? "Rewrite"
                            : `Rewrite as ${TONES[tone].toLowerCase()}`
                          : "Write this"}
                      </button>
                    </div>
                  )}
                </div>

                {errors[tab] && (
                  <p role="alert" className="mt-6 border border-ink p-4 text-sm">{errors[tab]}</p>
                )}
                {content && !busy && content.writtenFrom !== brief && (
                  <p className="mt-6 bg-paper p-4 text-sm">
                    The listing or contact details have changed since this was written.
                    Rewrite it to bring it up to date.
                  </p>
                )}
                {content && (
                  <div className={busy ? "opacity-50 transition-opacity" : "transition-opacity"}>
                    {Object.entries(content.fields).map(([key, value]) => (
                      <CopyField
                        key={`${tab}-${key}`}
                        name={FIELD_NAMES[tab][key] ?? key}
                        value={value}
                        prominent={["title", "headline", "subject"].includes(key)}
                        list={["bullets", "highlights"].includes(key)}
                        counted={tab === "text"}
                        disabled={busy}
                        flags={checkDraft(value, brief, isResidential(listing.facts.type))}
                        onSave={(next) => saveField(tab, key, next)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function ToneChoice({ tone, onChange }: { tone: Tone; onChange: (tone: Tone) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Tone</legend>
      <div className="grid grid-cols-3 border border-edge sm:inline-grid">
        {(Object.entries(TONES) as [Tone, string][]).map(([key, name]) => (
          <label
            key={key}
            className={`flex min-h-11 cursor-pointer items-center justify-center border-edge px-1 text-center text-[0.8125rem] leading-tight transition-colors not-first:border-l has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-navy sm:px-5 sm:text-sm ${
              tone === key ? "bg-navy text-white" : "hover:bg-paper"
            }`}
          >
            <input type="radio" name="tone" className="sr-only" checked={tone === key} onChange={() => onChange(key)} />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Facts({ listing }: { listing: Listing }) {
  const features = confirmedFeatures(listing);
  return (
    <>
      <dl className="text-sm">
        {factRows(listing.facts).map((row) => (
          <div key={row.label} className="flex justify-between gap-6 border-b border-line py-2">
            <dt className="shrink-0 text-grey">{row.label}</dt>
            <dd className="text-right tabular-nums">{row.value}</dd>
          </div>
        ))}
        {features.length > 0 && (
          <div className="border-b border-line py-2">
            <dt className="text-grey">From photos</dt>
            <dd>{features.join(", ")}</dd>
          </div>
        )}
      </dl>
      <Link href={`/listings/${listing.id}`} className="link mt-2 inline-block py-2 text-sm">
        Edit details
      </Link>
    </>
  );
}
