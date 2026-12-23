import type { NextRequest } from "next/server";
import { checkDraft } from "@/lib/checks";
import { factsBrief, isResidential } from "@/lib/facts";
import { ask } from "@/lib/server/ai";
import { aiRoute } from "@/lib/server/handler";
import { PART_SPECS, writerSystem } from "@/lib/server/prompts";
import { generateSchema } from "@/lib/server/schemas";
import type { PartId } from "@/lib/types";

export const maxDuration = 240;

type Draft = Record<string, string | string[]>;

const toFields = (part: PartId, draft: Draft): Record<string, string> =>
  Object.fromEntries(
    // Schema order, so fields always appear in the same order on screen.
    Object.keys(PART_SPECS[part].schema.shape).map((key) => {
      const value = draft[key];
      const joiner = key === "hashtags" ? " " : "\n";
      return [
        key,
        (Array.isArray(value)
          ? value.map((line) => line.trim()).filter(Boolean).join(joiner)
          : value
        ).trim(),
      ];
    }),
  );

const handle = aiRoute(generateSchema, async (input) => {
  const { part, tone, facts, features, contact, rules } = input;
  const spec = PART_SPECS[part];
  const brief = factsBrief(facts, features, contact);
  const residential = isResidential(facts.type);
  const system = writerSystem(facts.type, tone, contact.company, rules);
  const request = `<listing_details>\n${brief}\n</listing_details>\n\n${spec.instruction}`;

  const write = async (content: string) =>
    toFields(
      part,
      (await ask({
        system,
        schema: spec.schema,
        effort: "medium",
        messages: [{ role: "user", content }],
      })) as Draft,
    );
  const check = (fields: Record<string, string>) =>
    checkDraft(Object.values(fields).join("\n"), brief, residential);

  const first = await write(request);
  const issues = check(first);
  if (issues.length === 0) return { fields: first };

  // One corrected attempt. Anything still doubtful is flagged on screen.
  try {
    const second = await write(
      `${request}\n\nAn earlier draft had these problems. Write a new one that avoids them:\n${issues
        .map((issue) => `- ${issue.message}`)
        .join("\n")}`,
    );
    return { fields: check(second).length <= issues.length ? second : first };
  } catch {
    return { fields: first };
  }
});

export const POST = (request: NextRequest) => handle(request);
