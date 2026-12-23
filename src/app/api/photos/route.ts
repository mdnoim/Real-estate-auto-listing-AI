import type { NextRequest } from "next/server";
import { factsBrief } from "@/lib/facts";
import { ask } from "@/lib/server/ai";
import { aiRoute } from "@/lib/server/handler";
import { photoSchema, photoSystem } from "@/lib/server/prompts";
import { photosSchema } from "@/lib/server/schemas";

export const maxDuration = 240;

const handle = aiRoute(photosSchema, async ({ facts, photos, contact }) => {
  const { features } = await ask({
    system: photoSystem,
    schema: photoSchema,
    effort: "low",
    messages: [
      {
        role: "user",
        content: [
          ...photos.flatMap((data, i) => [
            { type: "text" as const, text: `Photo ${i + 1}` },
            {
              type: "image" as const,
              source: {
                type: "base64" as const,
                media_type: "image/jpeg" as const,
                data,
              },
            },
          ]),
          {
            type: "text",
            text: `<listing_details>\n${factsBrief(facts, [], contact)}\n</listing_details>\n\nList the features these photos show.`,
          },
        ],
      },
    ],
  });
  return {
    features: features
      .map((item) => ({
        text: item.feature.trim(),
        photos: item.photos.filter((n) => n >= 1 && n <= photos.length),
        conflict: item.conflict.trim(),
      }))
      .filter((item) => item.text && item.photos.length > 0)
      .slice(0, 12),
  };
});

export const POST = (request: NextRequest) => handle(request);
