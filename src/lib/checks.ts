/**
 * Plain checks run on every draft: on the server before it is returned, and
 * again in the browser so they still apply after an agent edits the text.
 */

const WORD_NUMBERS: Record<string, string> = {
  two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7",
  eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12",
  dozen: "12", twenty: "20", hundred: "100",
};

const canonical = (raw: string) => {
  const value = Number(raw.replace(/,/g, ""));
  return Number.isFinite(value) ? String(value) : raw;
};

interface FoundNumber {
  shown: string;
  value: string;
}

function numbersIn(text: string): FoundNumber[] {
  const found: FoundNumber[] = [];
  const digits =
    /(\d[\d,]*(?:\.\d+)?|\.\d+)(?:\s?(k|m|mm|million|thousand)\b)?/gi;
  for (const match of text.matchAll(digits)) {
    const raw = match[1].replace(/,+$/, "");
    const suffix = match[2]?.toLowerCase();
    const scale = !suffix ? 1 : /^(k|thousand)$/.test(suffix) ? 1e3 : 1e6;
    const value =
      scale === 1
        ? canonical(raw)
        : String(Math.round(Number(raw.replace(/,/g, "")) * scale));
    found.push({ shown: suffix ? match[0].trim() : raw, value });
  }
  for (const match of text.matchAll(/\b[a-z]+\b/gi)) {
    const value = WORD_NUMBERS[match[0].toLowerCase()];
    if (value) found.push({ shown: match[0], value });
  }
  return found;
}

/** Claims that need a source. Only allowed when the facts say them too. */
const CLAIMS: [RegExp, string][] = [
  [/\bcap(?:italization)? rates?\b/i, "a cap rate"],
  [/\bNOI\b|\bnet operating income\b/i, "operating income"],
  [/\b(?:ROI|cash[- ]on[- ]cash|guaranteed returns?)\b/i, "investment returns"],
  [/\b(?:fully|100%) (?:leased|occupied)\b|\boccupancy\b/i, "occupancy"],
  [/\baward(?:s|[- ]winning)?\b/i, "an award"],
  [/\b(?:anchor|national|credit) tenants?\b/i, "tenants"],
  [/\bclass a\b/i, "a building class"],
  [/\b(?:newly |recently |fully )?(?:renovated|remodeled)\b/i, "a renovation"],
  [/\bturn-?key\b|\bmove-in ready\b/i, "the property's condition"],
];

const FAIR_HOUSING: RegExp[] = [
  /\b(?:perfect|ideal|great) for (?:a )?(?:famil(?:y|ies)|couples?|singles?|students?|professionals?|retirees|seniors)\b/i,
  /\bfamily[- ](?:friendly|oriented)\b/i,
  /\bfamil(?:y|ies)\b/i,
  /\b(?:kids|children)\b/i,
  /\b(?:young|mature|working|single) (?:professionals?|adults?|persons?|people|couples?)\b/i,
  /\b(?:adults?[- ]only|empty[- ]nesters?|retirees|seniors?|bachelors?|newlyweds)\b/i,
  /\b(?:able[- ]bodied|handicapped|disabled|healthy)\b/i,
  /\b(?:christian|catholic|jewish|muslim|religious)\b/i,
  /\b(?:near|close to|steps from) (?:a |the )?(?:church(?:es)?|synagogues?|mosques?|temples?)\b/i,
  /\b(?:safe|good|desirable|exclusive|traditional|integrated) (?:neighborhood|community|area)\b/i,
  /\bmaster (?:bed|bath|suite)/i,
  /\bwalking distance\b/i,
  /\b(?:no|without) (?:section 8|vouchers?)\b/i,
];

export interface Flag {
  kind: "number" | "claim" | "housing";
  text: string;
  message: string;
}

export function checkDraft(
  text: string,
  brief: string,
  residential: boolean,
): Flag[] {
  const flags: Flag[] = [];
  const seen = new Set<string>();
  const add = (flag: Flag) => {
    const key = `${flag.kind}:${flag.text.toLowerCase()}`;
    if (!seen.has(key)) flags.push(flag);
    seen.add(key);
  };

  const known = new Set(numbersIn(brief).map((number) => number.value));
  // Phone numbers are also written as (251) 375-6677, so allow their parts.
  for (const phone of brief.matchAll(/(\d{3})[.\- ](\d{3})[.\- ](\d{4})/g))
    phone.slice(1).forEach((part) => known.add(canonical(part)));

  for (const number of numbersIn(text))
    if (!known.has(number.value))
      add({
        kind: "number",
        text: number.shown,
        message: `“${number.shown}” isn’t in the listing details.`,
      });

  for (const [pattern, name] of CLAIMS) {
    const match = text.match(pattern);
    if (match && !pattern.test(brief))
      add({
        kind: "claim",
        text: match[0],
        message: `“${match[0]}” mentions ${name}, which isn’t in the listing details.`,
      });
  }

  if (residential)
    for (const pattern of FAIR_HOUSING) {
      const match = text.match(pattern);
      if (match && !flags.some((f) => f.kind === "housing" && f.text.toLowerCase().includes(match[0].toLowerCase())))
        add({
          kind: "housing",
          text: match[0],
          message: `“${match[0]}” may break Fair Housing rules. Describe the property, not who should live there.`,
        });
    }
  return flags;
}
