import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-6";

/** An error whose message is safe and useful to show an agent. */
export class StudioError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

let client: Anthropic | undefined;

function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY)
    throw new StudioError(
      "The writer isn’t connected yet. Add ANTHROPIC_API_KEY to the site’s environment variables, then try again.",
      503,
    );
  client ??= new Anthropic({ maxRetries: 1, timeout: 100_000 });
  return client;
}

/** One structured request to Claude. Returns data that matches the schema. */
export async function ask<T extends z.ZodType>(options: {
  system: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  schema: T;
  effort: "low" | "medium";
}): Promise<z.infer<T>> {
  const anthropic = getClient();
  try {
    const response = await anthropic.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system: options.system,
      messages: options.messages,
      output_config: {
        effort: options.effort,
        format: betaZodOutputFormat(options.schema),
      },
      // If a safety filter wrongly declines a request, let another model answer.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (response.stop_reason !== "end_turn" || !response.parsed_output) {
      console.error("Claude returned no usable output:", response.stop_reason);
      throw new StudioError(
        "The draft came back incomplete. Try again.",
        502,
      );
    }
    return response.parsed_output as z.infer<T>;
  } catch (error) {
    if (error instanceof StudioError) throw error;
    console.error("Claude request failed:", error);
    if (
      error instanceof Anthropic.AuthenticationError ||
      error instanceof Anthropic.PermissionDeniedError
    )
      throw new StudioError(
        "The writer’s API key was refused. Check ANTHROPIC_API_KEY in the site’s settings.",
        503,
      );
    if (error instanceof Anthropic.RateLimitError)
      throw new StudioError(
        "The writer is busy right now. Wait a minute and try again.",
        429,
      );
    if (error instanceof Anthropic.APIConnectionError)
      throw new StudioError(
        "Couldn’t reach the writer. Try again in a moment.",
        504,
      );
    throw new StudioError("Something went wrong with that draft. Try again.", 502);
  }
}
