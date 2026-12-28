# Smriti

Learn crochet stitch by stitch. Smriti reads a written crochet pattern and builds the piece in 3D, round by round, so you can see what each round does before you make it.

## What it does

- **Pattern to 3D model.** Paste a pattern like `R3: [sc, inc] x6 (18)` and Smriti builds the piece from it.
- **Round by round.** Select a round to see the piece up to that point, with the round marked.
- **Stitch by stitch.** Play a round to watch each stitch get made, or jump to any stitch.
- **Count checking.** Every round's stitch count is worked out and compared with the count written in the pattern, so mistakes show up.
- **Save and share.** Sign in to save your patterns and share any of them with a public link.
- **Foundations.** Animated 3D lessons for the basics, including increase, decrease, skip, and back or front loop only.

## How the shape is made

The model isn't drawn by hand. Each round's radius comes from its stitch count, the same way real crochet gets its shape:

- Increases make the round wider, so the piece flares out.
- Even rounds keep the width, so the piece goes straight up.
- Decreases pull it back in.

Change the pattern and the shape changes with it.

## Supported so far

Crochet in the round and flat pieces, US terms (UK terms and chart symbols are converted by AI import):

- Stitches: `ch`, `sl st`, `sc`, `hdc`, `dc`, `tr`, `inc`, `dec`, `sk` (skip)
- Two-together decreases: `sc2tog`, `hdc2tog`, `dc2tog`, `invdec` (read as `dec`)
- Back or front loop only: `in blo`, `in flo`
- Where to work: `in magic ring`, `in each st`, `in same sp`, `in ch-sp`, corner spaces
- Repeats like `[2 sc, inc] x6`
- Stitch counts like `(24)`
- Round labels `R1`, `Rnd 1`, `Round 1`, and `R0` for a starting chain
- Colour changes: `change to B` (up to 6 colours, A to F)
- Flat motifs: granny squares and other shapes with corners (3 to 8 sides), and rows worked into a chain
- Multi-part patterns with headings like `Ear (make 2):`

## Tech stack

- **Web:** React, Vite, React Three Fiber, React Router, Tailwind
- **API:** Hono, deployed as Vercel functions
- **Database:** Postgres (Neon) with Prisma
- **Auth:** Better Auth — Google, email + password, email codes (OTP), password reset
- **Parser:** Peggy grammar, shared between web and API
- **AI:** Mastra (workflow and retries), Gemini, Langfuse (tracing and evals)
- **Testing and CI:** Vitest, GitHub Actions

## Project structure

```
smriti/
  apps/web          React app, 3D model with React Three Fiber
  apps/api          Hono API: auth, saving and sharing patterns, AI import
  apps/api/evals    Eval dataset (20 hand-checked patterns) and experiment script
  packages/parser   Pattern grammar (Peggy), stitch counting, round expansion
```

The parser is its own package so the same code runs in the browser and on the server.

## Run it locally

Requires Node and pnpm.

1. Install dependencies:
   ```
   pnpm install
   ```
2. Copy `.env.example` to `.env` in `apps/api` and `apps/web`, and fill in the values (database URL, Google OAuth keys, Gmail address and app password for sending codes, Gemini API key, and Langfuse keys for AI import).
3. Run:
   ```
   pnpm dev     # start web + API
   pnpm test    # run parser tests
   pnpm build   # production build
   ```
4. Evals (optional):
   ```
   pnpm --filter @smriti/api eval:seed            # upload the eval patterns to Langfuse
   pnpm --filter @smriti/api eval:run <run-name>  # run the AI on all of them and score it
   ```

## AI features

Smriti's parser and stitch-count checker already know exactly what a valid pattern looks like, so the AI uses them as the source of truth: the model writes, the parser checks.

**Pattern import (done).** Paste a messy pattern from a blog, in UK terms or in Thai chart symbols, and it gets converted to Smriti's format.

- The model returns pieces and rounds as structured output, and code writes the final text, so headings and line breaks are always valid.
- The parser and count checker validate the result. Any errors go back to the model for up to 3 retries.
- Rounds Smriti can't show yet (puff, post stitches) are left out and listed in notes instead of being made up.
- You review the result before saving. Signed-in users only, with a daily limit.

**Evals (done).** 20 real, varied patterns (amigurumi, granny squares, flowers, a bag, UK and Thai patterns), each with a hand-checked correct answer, run as Langfuse experiments. Scored on: valid first try, valid after retries, stitch counts matching round by round, and notes.

| Run | Valid | Counts correct |
|---|---|---|
| Baseline (plain text output) | 15% | 20% |
| Structured output | 60% | 55% |

**Next**

- Fix my pattern: when a round's count is off, suggest the likely mistake ("R3 is 2 short, probably a missing inc").
- Pattern import from a photo or PDF.
- Track cost and time per import.

## Roadmap

- **Pattern library:** a set of ready-to-try patterns
- **Knitting:** flat knitting patterns as grid charts
- **Hand guidance:** webcam-based feedback on how you hold the hook
