# Smriti

Learn crochet stitch by stitch. Smriti reads a written crochet pattern and builds the piece in 3D, round by round, so you can see what each round does before you make it.

## What it does

- **Pattern to 3D model.** Paste a pattern like `R3: [sc, inc] x6 (18)` and Smriti builds the piece from it.
- **Round by round.** Select a round to see the piece up to that point, with the round marked.
- **Stitch by stitch.** Play a round to watch each stitch get made, or jump to any stitch.
- **Count checking.** Every round's stitch count is worked out and compared with the count written in the pattern, so mistakes show up.
- **Save and share.** Sign in to save your patterns and share any of them with a public link.

## How the shape is made

The model isn't drawn by hand. Each round's radius comes from its stitch count, the same way real crochet gets its shape:

- Increases make the round wider, so the piece flares out.
- Even rounds keep the width, so the piece goes straight up.
- Decreases pull it back in.

Change the pattern and the shape changes with it.

## Supported so far

Crochet in the round, US terms:

- Stitches: `ch`, `sl st`, `sc`, `hdc`, `dc`, `inc`, `dec`
- Where to work: `in magic ring`, `in each st`, `in same sp`, `in ch-sp`, corner spaces
- Repeats like `[2 sc, inc] x6`
- Stitch counts like `(24)`
- Round labels `R1`, `Rnd 1`, `Round 1`
- Multi-part patterns with headings like `Ear (make 2):`

## Tech stack

- **Web:** React, Vite, React Three Fiber, React Router, Tailwind
- **API:** Hono, deployed as Vercel functions
- **Database:** Postgres (Neon) with Prisma
- **Auth:** Better Auth — Google, email + password, email codes (OTP), password reset
- **Parser:** Peggy grammar, shared between web and API

## Project structure

```
smriti/
  apps/web          React app, 3D model with React Three Fiber
  apps/api          Hono API: auth, saving and sharing patterns
  packages/parser   Pattern grammar (Peggy), stitch counting, round expansion
```

The parser is its own package so the same code runs in the browser and on the server.

## Run it locally

Requires Node and pnpm.

1. Install dependencies:
   ```
   pnpm install
   ```
2. Copy `.env.example` to `.env` in `apps/api` and `apps/web`, and fill in the values (database URL, Google OAuth keys, Gmail address and app password for sending codes).
3. Run:
   ```
   pnpm dev     # start web + API
   pnpm test    # run parser tests
   pnpm build   # production build
   ```

## AI roadmap

Smriti's parser and stitch-count checker already know exactly what a valid pattern looks like. The AI features use them as the source of truth: the model writes, and the parser checks.

1. **Pattern import (text).** Paste a messy pattern from a blog or PDF, and an LLM converts it to Smriti's format.
   - The parser and count checker validate the output. Any errors go back to the model for up to 3 retries.
   - Anything Smriti can't represent yet is listed as "skipped" instead of being made up.
   - You review the result before saving.
2. **Evals.** A fixed set of real messy patterns, each with a hand-written correct version, measures:
   - % valid on the first try vs after retries
   - % matching the correct version round by round
   - cost and time per import
3. **Fix my pattern.** When a round's count is off, suggest the likely mistake (for example, "R3 is 2 short, probably a missing inc"). Measured by breaking correct patterns on purpose and checking how often the real mistake is found.
4. **Pattern import (photo/PDF).** The same pipeline, starting from an image or file.

Built with Mastra (workflow and retries), Gemini, and Langfuse (tracing and eval results). Imports are for signed-in users only, with a daily limit per user.

## Roadmap

- **Foundations:** animated 3D lessons for each stitch, with hook and yarn
- **Pattern library:** a set of ready-to-try patterns
- **Knitting:** flat knitting patterns as grid charts
- **Hand guidance:** webcam-based feedback on how you hold the hook
