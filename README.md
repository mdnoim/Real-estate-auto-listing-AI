# Listing Studio

Listing copy for Hamilton & Co. agents. An agent enters a property, confirms
what the photos show, and gets text to check, copy and post by hand. Nothing is
published automatically.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then add ANTHROPIC_API_KEY
npm run dev
```

## Deploy on Vercel

Import the repository, add `ANTHROPIC_API_KEY` under Environment Variables, and
deploy. No database or other services. Every page is set to noindex.

"Enter demo" is not a password. The app limits requests per visitor, but only
within each server instance, so set a spending limit on the API key as well.

## Where things are

| To change | Edit |
|---|---|
| Company, agents, phone, email, writing rules for everyone | `src/config/company.ts` |
| Sample listings | `src/data/listings.ts`, photos in `public/listings` |
| What the AI is told | `src/lib/server/prompts.ts` |
| Number, claim and Fair Housing checks | `src/lib/checks.ts` |
| Colors and type | `src/app/globals.css` |

## How drafts are kept honest

1. The writer only receives the form details and the features an agent ticked.
   It never sees the photos.
2. Each draft is checked for numbers and claims that aren't in those details,
   and residential listings for Fair Housing wording. A draft that fails is
   rewritten once.
3. Anything still doubtful is marked next to the text. The same checks run again
   after an agent edits.

These checks catch common problems, not every one. The agent's read is the last step.

Listings and photos are saved in the agent's browser (IndexedDB) and don't sync
between devices. The Settings screen also saves to that browser only, on top of
the defaults in `src/config/company.ts`.
