import "server-only";
import { z } from "zod";
import {
  DEALS, LEASE_TERMS, PARTS, PROPERTY_TYPES, RATE_UNITS, TONES,
} from "@/lib/types";

const keys = <T extends object>(options: T) =>
  z.enum(Object.keys(options) as [keyof T & string, ...(keyof T & string)[]]);

const number = z.string().regex(/^(\d*\.?\d*)$/).max(14);

export const factsSchema = z.object({
  type: keys(PROPERTY_TYPES),
  deal: keys(DEALS),
  address: z.string().trim().min(1).max(200),
  buildingSf: number,
  acres: number,
  approximate: z.boolean(),
  price: number,
  rate: number,
  rateUnit: keys(RATE_UNITS),
  leaseTerm: keys(LEASE_TERMS),
  zoning: z.string().max(200),
  parking: z.string().max(200),
  yearBuilt: z.string().max(40),
  highlights: z.string().max(3000),
  agentId: z.string().max(60),
});

const contactSchema = z.object({
  company: z.string().trim().min(1).max(80),
  officePhone: z.string().max(40),
  website: z.string().max(100),
  agent: z.object({
    name: z.string().trim().min(1).max(80),
    title: z.string().max(60),
    phone: z.string().max(40),
    email: z.string().max(120),
  }),
});

export const generateSchema = z.object({
  part: keys(PARTS),
  tone: keys(TONES),
  facts: factsSchema,
  features: z.array(z.string().trim().min(1).max(200)).max(40),
  contact: contactSchema,
  rules: z.array(z.string().trim().min(1).max(300)).max(15),
});

export const photosSchema = z.object({
  facts: factsSchema,
  contact: contactSchema,
  /** Small JPEGs as bare base64, in photo order. */
  photos: z.array(z.string().regex(/^[A-Za-z0-9+/=]+$/).max(900_000)).min(1).max(10),
});
