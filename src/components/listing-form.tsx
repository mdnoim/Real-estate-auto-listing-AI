"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { emptyFacts } from "@/data/listings";
import {
  applies,
  blankDetails,
  formatNumber,
  isResidential,
  splitAddress,
} from "@/lib/facts";
import { agentFor, useSettings } from "@/lib/settings";
import { isSample, newId, removeListing, saveListing } from "@/lib/store";
import {
  DEALS,
  LEASE_TERMS,
  type Listing,
  type ListingFacts,
  type Photo,
  PROPERTY_TYPES,
  RATE_UNITS,
} from "@/lib/types";
import { PhotoPicker } from "./photo-picker";
import { Band, overBand, pageGrid } from "./steps";

export function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const settings = useSettings();
  const [facts, setFacts] = useState<ListingFacts>(listing?.facts ?? emptyFacts);
  const [photos, setPhotos] = useState<Photo[]>(listing?.photos ?? []);
  const [addressMissing, setAddressMissing] = useState(false);

  const set = <K extends keyof ListingFacts>(key: K, value: ListingFacts[K]) =>
    setFacts((current) => ({ ...current, [key]: value }));
  const has = (field: Parameters<typeof applies>[1]) => applies(facts.type, field);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!facts.address.trim()) {
      setAddressMissing(true);
      document.getElementById("address")?.focus();
      return;
    }
    const id = listing?.id ?? newId();
    const kept = new Set(photos.map((photo) => photo.id));
    saveListing({
      id,
      facts,
      photos,
      features: listing?.features ?? [],
      checkedPhotoIds: (listing?.checkedPhotoIds ?? []).filter((p) => kept.has(p)),
      content: listing?.content ?? {},
      updatedAt: 0,
    });
    router.push(`/listings/${id}/${photos.length ? "photos" : "copy"}`);
  }

  const blanks = blankDetails(facts);

  return (
    <>
      <Band current="details" id={listing?.id}>
        <h1 className="text-3xl sm:text-4xl">
          {listing ? splitAddress(listing.facts.address)[0] : "New listing"}
        </h1>
        {listing ? (
          <p className="mt-3 text-navy-text">
            {splitAddress(listing.facts.address)[1]}
          </p>
        ) : (
          <p className="mt-3 max-w-md text-navy-text">
            Fill in what you know. Anything left blank stays out of the copy.
          </p>
        )}
      </Band>
      <form
        onSubmit={submit}
        noValidate
        className={pageGrid}
      >
        <div className={`lg:col-span-6 ${overBand}`}>
          <div className="lg:sticky lg:top-8">
            <PhotoPicker photos={photos} onChange={setPhotos} />
          </div>
        </div>

        <div className="sheet px-5 pb-8 sm:px-8 lg:col-span-6 lg:mt-8">

          <Group title="Property">
            <Field label="Address" htmlFor="address" error={addressMissing && !facts.address.trim() ? "Add an address so the copy can say where the property is." : ""}>
              <input
                id="address"
                className="field"
                autoComplete="off"
                placeholder="Street, city, state, ZIP"
                value={facts.address}
                aria-invalid={addressMissing && !facts.address.trim()}
                aria-describedby="address-error"
                onChange={(e) => set("address", e.target.value)}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Select label="Property type" value={facts.type} options={PROPERTY_TYPES} onChange={(v) => set("type", v)} />
              <Select label="Sale or lease" value={facts.deal} options={DEALS} onChange={(v) => set("deal", v)} />
            </div>
            {isResidential(facts.type) && (
              <p className="text-sm text-grey">
                Fair Housing wording rules apply to this listing. Drafts are
                written and checked against them.
              </p>
            )}
          </Group>

          <Group title="Size and terms">
            <div className="grid gap-5 sm:grid-cols-2">
              {has("buildingSf") && (
                <NumberField label="Building size" unit="SF" value={facts.buildingSf} onChange={(v) => set("buildingSf", v)} />
              )}
              {has("acres") && (
                <NumberField label={facts.type === "land" ? "Land size" : "Site size"} unit="acres" decimal value={facts.acres} onChange={(v) => set("acres", v)} />
              )}
            </div>
            <label className="flex min-h-6 w-fit cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-navy"
                checked={facts.approximate}
                onChange={(e) => set("approximate", e.target.checked)}
              />
              Sizes are approximate, show as +/-
            </label>
            {facts.deal !== "lease" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <NumberField label="Asking price" unit="$" before decimal value={facts.price} onChange={(v) => set("price", v)} />
              </div>
            )}
            {facts.deal !== "sale" && (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
                <div className="col-span-2 sm:col-span-1">
                  <NumberField label="Lease rate" unit="$" before decimal value={facts.rate} onChange={(v) => set("rate", v)} />
                </div>
                <Select label="Per" value={facts.rateUnit} options={RATE_UNITS} onChange={(v) => set("rateUnit", v)} />
                <Select label="Lease type" value={facts.leaseTerm} options={LEASE_TERMS} onChange={(v) => set("leaseTerm", v)} />
              </div>
            )}
          </Group>

          <Group title="Site and building">
            <TextField label="Zoning" placeholder="B-2, Neighborhood Business" value={facts.zoning} onChange={(v) => set("zoning", v)} />
            {(has("parking") || has("yearBuilt")) && (
              <div className="grid gap-5 sm:grid-cols-2">
                {has("parking") && <TextField label="Parking" placeholder="14 spaces" value={facts.parking} onChange={(v) => set("parking", v)} />}
                {has("yearBuilt") && <TextField label="Year built" numeric value={facts.yearBuilt} onChange={(v) => set("yearBuilt", v)} />}
              </div>
            )}
            <Field label="Highlights" htmlFor="highlights" hint="One per line. Frontage, traffic counts, access, recent work.">
              <textarea
                id="highlights"
                rows={6}
                className="field resize-y leading-relaxed"
                maxLength={3000}
                value={facts.highlights}
                onChange={(e) => set("highlights", e.target.value)}
              />
            </Field>
          </Group>

          <Group title="Contact">
            <Select
              label="Listing agent"
              value={agentFor(settings, facts.agentId).id}
              options={Object.fromEntries(settings.agents.map((a) => [a.id, [a.name, a.title].filter(Boolean).join(", ")]))}
              onChange={(v) => set("agentId", v)}
            />
          </Group>

          <div className="mt-10 border-t border-line pt-6">
            {blanks.length > 0 && (
              <p className="mb-6 text-sm text-grey">
                Left blank: {blanks.join(", ")}. The copy won’t mention{" "}
                {blanks.length === 1 ? "it" : "them"}.
              </p>
            )}
            <button className="btn btn-main w-full sm:w-auto">
              {photos.length ? "Save and check photos" : "Save and write copy"}
            </button>
          </div>
          {listing && listing.updatedAt > 0 && <RemoveListing id={listing.id} />}
        </div>
      </form>
    </>
  );
}

/** Asks once in place, since this can't be undone. */
function RemoveListing({ id }: { id: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const sample = isSample(id);

  if (!asking)
    return (
      <button type="button" className="link mt-6 py-2 text-sm text-grey" onClick={() => setAsking(true)}>
        {sample ? "Undo all changes to this listing" : "Delete this listing"}
      </button>
    );
  return (
    <div role="alert" className="mt-6 bg-paper p-5 text-sm">
      <p>
        {sample
          ? "This brings back Hamilton’s original details and photos, and removes the copy written for it."
          : "This removes the listing, its photos and its copy from this browser. It can’t be undone."}
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          className="btn btn-main min-h-10 px-4"
          onClick={() => {
            router.push("/listings");
            removeListing(id);
          }}
        >
          {sample ? "Undo all changes" : "Delete listing"}
        </button>
        <button type="button" className="btn btn-line min-h-10 bg-white px-4" onClick={() => setAsking(false)}>
          Keep it
        </button>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-9 border-t border-line pt-7 first:mt-0 first:border-t-0">
      <legend className="float-left mb-5 w-full font-serif text-xl text-navy">{title}</legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {hint && <p className="-mt-1 mb-2 text-sm text-grey">{hint}</p>}
      {children}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-sm font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  numeric,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  numeric?: boolean;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <input
        id={id}
        className="field"
        autoComplete="off"
        inputMode={numeric ? "numeric" : undefined}
        maxLength={numeric ? 4 : 200}
        placeholder={placeholder}
        value={value}
        onChange={(e) =>
          onChange(numeric ? e.target.value.replace(/\D/g, "") : e.target.value)
        }
      />
    </Field>
  );
}

/** Keeps digits only, and shows thousands separators as you type. */
function NumberField({
  label,
  unit,
  before,
  decimal,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  before?: boolean;
  decimal?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <div className="relative">
        <input
          id={id}
          className={`field tabular-nums ${before ? "pl-7" : "pr-16"}`}
          inputMode={decimal ? "decimal" : "numeric"}
          autoComplete="off"
          aria-describedby={`${id}-unit`}
          value={formatNumber(value)}
          onChange={(e) => {
            const [whole, ...rest] = e.target.value
              .replace(decimal ? /[^\d.]/g : /\D/g, "")
              .split(".");
            onChange(
              (rest.length ? `${whole}.${rest.join("").slice(0, 3)}` : whole).slice(0, 13),
            );
          }}
        />
        <span
          id={`${id}-unit`}
          className={`pointer-events-none absolute inset-y-0 flex items-center text-grey ${before ? "left-3" : "right-3"}`}
        >
          {unit}
        </span>
      </div>
    </Field>
  );
}

function Select<K extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: K;
  options: Readonly<Record<K, string>>;
  onChange: (value: K) => void;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value as K)}>
        {(Object.entries(options) as [K, string][]).map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
}
