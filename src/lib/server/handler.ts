import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { DEMO_COOKIE } from "@/lib/session";
import { StudioError } from "./ai";

const HOUR = 60 * 60 * 1000;
const PER_HOUR = Number(process.env.AI_REQUESTS_PER_HOUR) || 60;
const visits = new Map<string, number[]>();

/**
 * Basic per-visitor limit. It lives in memory, so each server instance counts
 * separately: the spending cap on the API key is the real backstop.
 */
function countVisit(visitor: string) {
  const now = Date.now();
  if (visits.size > 5000) visits.clear();
  const recent = (visits.get(visitor) ?? []).filter((time) => now - time < HOUR);
  if (recent.length >= PER_HOUR)
    throw new StudioError(
      "You’ve reached the hourly limit for this demo. Try again in an hour.",
      429,
    );
  visits.set(visitor, [...recent, now]);
}

/** Shared guard for the AI routes: session, limit, validation, errors. */
export function aiRoute<T extends z.ZodType>(
  schema: T,
  run: (input: z.infer<T>) => Promise<unknown>,
) {
  return async (request: Request): Promise<Response> => {
    try {
      if (!(await cookies()).has(DEMO_COOKIE))
        throw new StudioError("Your session has ended. Enter the demo again.", 401);

      const input = schema.safeParse(await request.json().catch(() => null));
      if (!input.success) {
        console.error("Rejected request:", z.prettifyError(input.error));
        throw new StudioError(
          "Some listing details couldn’t be read. Check the form and try again.",
          400,
        );
      }
      const visitor =
        request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
      countVisit(visitor);
      return Response.json(await run(input.data));
    } catch (error) {
      if (error instanceof StudioError)
        return Response.json({ error: error.message }, { status: error.status });
      console.error(error);
      return Response.json(
        { error: "Something went wrong. Try again." },
        { status: 500 },
      );
    }
  };
}
