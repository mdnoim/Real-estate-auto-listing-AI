export const PROPERTY_TYPES = {
  office: "Office",
  retail: "Retail",
  industrial: "Industrial / warehouse",
  land: "Land",
  multifamily: "Multifamily / loft",
  storage: "Storage",
} as const;
export type PropertyType = keyof typeof PROPERTY_TYPES;

export const DEALS = {
  sale: "For sale",
  lease: "For lease",
  both: "For sale or lease",
} as const;
export type Deal = keyof typeof DEALS;

export const LEASE_TERMS = {
  "": "Not stated",
  NNN: "NNN",
  "modified gross": "Modified gross",
  "full service": "Full service",
  gross: "Gross",
} as const;
export type LeaseTerm = keyof typeof LEASE_TERMS;

export const RATE_UNITS = {
  "sf-year": "$/SF/yr",
  month: "$/month",
} as const;
export type RateUnit = keyof typeof RATE_UNITS;

export const TONES = {
  professional: "Professional",
  investor: "Investor-focused",
  punchy: "Short and punchy",
} as const;
export type Tone = keyof typeof TONES;

/** What the agent typed. Numbers stay as text so "blank" is always blank. */
export interface ListingFacts {
  type: PropertyType;
  deal: Deal;
  address: string;
  buildingSf: string;
  acres: string;
  approximate: boolean;
  price: string;
  rate: string;
  rateUnit: RateUnit;
  leaseTerm: LeaseTerm;
  zoning: string;
  parking: string;
  yearBuilt: string;
  /** One highlight per line. */
  highlights: string;
  agentId: string;
}

export interface Photo {
  id: string;
  /** A file in /public or a data URL for uploads. */
  src: string;
  name: string;
}

export interface Feature {
  id: string;
  text: string;
  /** Ids of the photos it was seen in. Empty when the agent added it. */
  photoIds: string[];
  /** Why this clashes with the form, if it does. */
  conflict: string;
  confirmed: boolean;
}

/** Who the copy is from. Sent with each request, taken from Settings. */
export interface Contact {
  company: string;
  officePhone: string;
  website: string;
  agent: { name: string; title: string; phone: string; email: string };
}

export const PARTS = {
  description: "Description",
  sites: "LoopNet / Crexi",
  flyer: "Flyer",
  social: "Social posts",
  email: "Email",
  text: "Text message",
} as const;
export type PartId = keyof typeof PARTS;
export const PART_IDS = Object.keys(PARTS) as PartId[];

export interface PartContent {
  fields: Record<string, string>;
  tone: Tone;
  /** The facts this was written from, to spot copy that has gone stale. */
  writtenFrom: string;
  edited: boolean;
}

export interface Listing {
  id: string;
  facts: ListingFacts;
  photos: Photo[];
  features: Feature[];
  /** Photo ids already looked at, so we know when a check is out of date. */
  checkedPhotoIds: string[];
  content: Partial<Record<PartId, PartContent>>;
  updatedAt: number;
}
