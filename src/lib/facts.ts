import {
  type Contact,
  DEALS,
  type Listing,
  type ListingFacts,
  PROPERTY_TYPES,
  type PropertyType,
} from "./types";

export type OptionalField =
  | "buildingSf"
  | "acres"
  | "zoning"
  | "parking"
  | "yearBuilt";

/** Which details apply to which kind of property. */
const FIELDS: Record<PropertyType, OptionalField[]> = {
  office: ["buildingSf", "acres", "zoning", "parking", "yearBuilt"],
  retail: ["buildingSf", "acres", "zoning", "parking", "yearBuilt"],
  industrial: ["buildingSf", "acres", "zoning", "parking", "yearBuilt"],
  land: ["acres", "zoning"],
  multifamily: ["buildingSf", "acres", "zoning", "parking", "yearBuilt"],
  storage: ["buildingSf", "acres", "zoning", "parking", "yearBuilt"],
};

export const applies = (type: PropertyType, field: OptionalField) =>
  FIELDS[type].includes(field);

export const isResidential = (type: PropertyType) => type === "multifamily";

export function formatNumber(value: string): string {
  const [whole, decimal] = value.replace(/,/g, "").split(".");
  if (!whole && !decimal) return "";
  const grouped = (whole || "0").replace(/\B(?=(\d{3})+$)/g, ",");
  return decimal === undefined ? grouped : `${grouped}.${decimal}`;
}

export const highlightList = (facts: ListingFacts) =>
  facts.highlights
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export interface FactRow {
  label: string;
  value: string;
}

/** Facts in display order. Blank or irrelevant ones are left out. */
export function factRows(facts: ListingFacts): FactRow[] {
  const near = facts.approximate ? "+/- " : "";
  const rows: FactRow[] = [
    { label: "Type", value: PROPERTY_TYPES[facts.type] },
    { label: "Deal", value: DEALS[facts.deal] },
  ];
  const add = (label: string, value: string) => {
    if (value.trim()) rows.push({ label, value: value.trim() });
  };
  const has = (field: OptionalField) => applies(facts.type, field);

  if (has("buildingSf") && facts.buildingSf)
    add("Building", `${near}${formatNumber(facts.buildingSf)} SF`);
  if (has("acres") && facts.acres)
    add("Site", `${near}${formatNumber(facts.acres)} acres`);
  if (facts.deal !== "lease" && facts.price)
    add("Asking price", `$${formatNumber(facts.price)}`);
  if (facts.deal !== "sale" && facts.rate) {
    const unit = facts.rateUnit === "month" ? "/month" : "/SF/yr";
    add(
      "Lease rate",
      `$${formatNumber(facts.rate)}${unit}${facts.leaseTerm ? ` ${facts.leaseTerm}` : ""}`,
    );
  }
  if (has("zoning")) add("Zoning", facts.zoning);
  if (has("parking")) add("Parking", facts.parking);
  if (has("yearBuilt")) add("Year built", facts.yearBuilt);
  return rows;
}

/** Plain names of details left empty, for the "won't be mentioned" note. */
export function blankDetails(facts: ListingFacts): string[] {
  const names: string[] = [];
  const check = (field: OptionalField, name: string) => {
    if (applies(facts.type, field) && !facts[field].trim()) names.push(name);
  };
  check("buildingSf", "building size");
  check("acres", "acreage");
  if (facts.deal !== "lease" && !facts.price) names.push("asking price");
  if (facts.deal !== "sale" && !facts.rate) names.push("lease rate");
  check("zoning", "zoning");
  check("parking", "parking");
  check("yearBuilt", "year built");
  return names;
}

/**
 * The full brief given to the writer, and the only text its output is
 * checked against. Used on the server and in the browser so both agree.
 */
export function factsBrief(
  facts: ListingFacts,
  features: string[],
  contact: Contact,
): string {
  const { agent } = contact;
  const optional = (label: string, value: string) =>
    value.trim() ? [`${label}: ${value.trim()}`] : [];
  const lines = [
    `Address: ${facts.address.trim()}`,
    ...factRows(facts).map((row) => `${row.label}: ${row.value}`),
  ];
  const highlights = highlightList(facts);
  if (highlights.length)
    lines.push("Highlights:", ...highlights.map((item) => `- ${item}`));
  if (features.length)
    lines.push(
      "Features the agent confirmed from photos:",
      ...features.map((item) => `- ${item}`),
    );
  lines.push(
    `Contact: ${[agent.name, agent.title, contact.company].filter((item) => item.trim()).join(", ")}`,
    ...optional("Contact phone", agent.phone),
    ...optional("Office phone", contact.officePhone),
    ...optional("Contact email", agent.email),
    ...optional("Website", contact.website),
  );
  return lines.join("\n");
}

export const confirmedFeatures = (listing: Listing) =>
  listing.features
    .filter((feature) => feature.confirmed && feature.text.trim())
    .map((feature) => feature.text.trim());

export const listingBrief = (listing: Listing, contact: Contact) =>
  factsBrief(listing.facts, confirmedFeatures(listing), contact);

/** The figure that matters most when scanning a list. */
export function mainSize(facts: ListingFacts): string {
  const rows = factRows(facts);
  const find = (label: string) => rows.find((row) => row.label === label)?.value;
  return find("Building") ?? find("Site") ?? "";
}

export const priceLines = (facts: ListingFacts): string[] =>
  factRows(facts)
    .filter((row) => row.label === "Asking price" || row.label === "Lease rate")
    .map((row) => row.value);

/** "210 Dauphin Street" and "Mobile, AL 36602" */
export function splitAddress(address: string): [string, string] {
  const comma = address.indexOf(",");
  if (comma < 0) return [address.trim(), ""];
  return [address.slice(0, comma).trim(), address.slice(comma + 1).trim()];
}
