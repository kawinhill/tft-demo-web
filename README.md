# Fellowship Alumni Portal (TFT Full-Stack Exercise)

A small working slice of Teach for Thailand's Fellowship Portal: alumni sign up, fill out a
profile/progress survey with real conditional branching, and browse a community feed that
respects a data-sharing consent flag.

Stack: Next.js (App Router) · Express + tRPC · PostgreSQL + Drizzle ORM · JWT auth.

## Data model and why it's structured this way

Each alumnus's survey answers are stored in three related tables, rather than one giant table
with a column for every possible question:

- **One profile record per person**: holding everything that's a single answer, their
  employment status, job details, impact story, recommendation score, and consent choice.
- **A small table for "who their work impacted"**: one entry per group they said they reached
  (e.g. "students directly, 120 people"; "teachers, 8 people"), instead of cramming a variable
  number of answers into one row.
- **A small table for "skills they're willing to share"**: one entry per skill they checked.

The reasoning: most of the survey's questions are answered once and always travel together as a
single profile. Job status, story, score, and consent don't make sense on their own, so they
live in one place. But two of the questions are genuine "check all that apply" lists where each
selection can carry its own extra detail (like how many people a given group reached). Modeling
those as their own small tables, one row per selection, mirrors the shape of the actual data
far better than trying to force a checklist into a handful of fixed columns, and it means
questions like "how many alumni offered this particular skill?" can be answered directly instead
of having to unpack a bundled answer first. Every time someone updates their profile, those two
lists are simply cleared and rebuilt from what they submitted. With only 5–11 possible options
per list, that's simpler and safer than trying to patch in just the differences.

## How the conditional logic was approached

Two of the survey questions change what's asked next depending on how they're answered:
employment status decides whether someone sees "current job" questions or "freelance work"
questions (or neither, if they're unemployed or a student), and "did you contribute to
education this year?" decides whether a follow-up question about who was impacted appears at
all.

The temptation with a form like this is to sprinkle "if this answer, then show that field"
checks throughout the code, wherever they happen to be needed. Instead, the rule for "which
branch does this employment status belong to" was written exactly once, in a single named place,
and reused everywhere that decision needs to be made, both by the screen deciding what to
display, and by the server double-checking, when the form is submitted, that the answers
actually match the branch the person was on. That way there's only one definition of the survey's
branching logic to ever update, rather than several copies that could quietly drift out of sync
with each other over time. The same double-checking happens for the two "check all that apply"
questions, so a submission can't accidentally mix in an answer that doesn't belong.

## Respecting the consent flag

The Community View's only entry point, `community.list` in `packages/api/src/routers/community.ts`,
hardcodes `eq(alumniProfile.consentStatus, "consent")` in its `where` clause; it is never derived
from client input, and no other query path exposes profile rows. This means there's no client-side
filter to accidentally bypass: alumni who selected "Do not consent" are never sent to the browser
in the first place. The seed data deliberately includes two non-consenting alumni sharing an
employment status with a consenting one, specifically so the filter and the consent rule can be
seen interacting correctly rather than only tested in isolation.

## JWT auth

Logging in works like being handed a signed, tamper-evident pass rather than a name on a
guest list that has to be checked every single time. When someone signs up or signs in, the
server checks their password and, if it's correct, hands back a small signed token: proof of
who they are that can be verified instantly just by checking its signature, without looking
anything up in a database. It's the digital equivalent of a wristband with a hologram: security
can confirm it's genuine on sight, instead of calling back to the box office to check a list
every time.

That token is what proves someone is logged in for the rest of their visit. It's checked on
every page they load and every action they take, and each of those checks is just a signature
check, not a database lookup. Because the brief called for a simple, minimal login flow rather
than a full production authentication system, this was built by hand from small, well-understood
building blocks (password encryption and digital signing) instead of pulling in a large,
general-purpose login framework. That keeps the whole flow short enough to read end to end and
explain in a few sentences, which felt like the right tradeoff for an exercise like this.

The one deliberate simplification worth calling out: signing out just discards the pass on the
person's own device: there's no central "list of who's logged in" to update, since none is kept.
That means a token copied elsewhere before sign-out would still work until it naturally expires
an hour later. That's a reasonable shortcut for a demo, and clearly not something to carry into a
real production system without additional safeguards, which is exactly the kind of tradeoff
called out below.

## Assumptions

- Seeded alumni (`packages/db/src/seed.ts`) are display-only: they have `user`/`alumni_profile`
  rows but a `null` `passwordHash`, since they never need to log in. Only a real signed-up
  account needs to authenticate to browse the Community View.
- The Postgres container is mapped to host port **5434**, not the default 5432, to avoid
  colliding with other local Postgres instances. Change `packages/db/docker-compose.yml`
  and `DATABASE_URL` together if 5434 is also taken.
- `db:push` (schema push, no migration files) is used instead of generated migrations, since this
  is a fresh, local-only dev database with nothing to preserve. See "what I'd do differently."
- The exact option list for 1d ("type of work") wasn't fully specified in the source survey
  beyond examples ("tutoring," "translation," "consulting"); a small reasonable list plus
  "Other" (with a free-text field) was used.
- JWT expiry is hardcoded to 1 hour with no refresh flow, since this is out of scope for a
  minimal/mocked auth flow per the brief.

## What I'd do differently with more time

- Switch from `db:push` to versioned `db:generate`/`db:migrate` migrations before this touched
  any shared/deployed environment.
- Add optimistic UI updates and inline (not just on-submit) validation error messages for the
  profile form.
- Paginate `community.list` rather than returning the full result set (fine at seed-data scale,
  not at real alumni-network scale).
- Add a short-TTL JWT + refresh-token flow instead of a flat 1-hour expiry.
- Automated tests for the conditional-logic edge cases (branch switching, 2a/Q4 empty-selection
  cases) and for the consent-enforcement query specifically, given how easy that rule is to
  regress silently.

## Running it locally

```bash
npm install
npm run db:start   # starts local Postgres via docker compose (packages/db/docker-compose.yml)
npm run db:push    # creates all tables, including the new alumni_* ones
npm run db:seed    # seeds 9 fake alumni, 2 of them "do_not_consent"
npm run dev        # server on :3000, web app on :3001
```

Then open [http://localhost:3001](http://localhost:3001), sign up a new account, fill out
`/profile`, and browse `/community`. Copy `apps/server/.env.example` → `apps/server/.env` and
`apps/web/.env.example` → `apps/web/.env` first if they don't already exist (they're gitignored).

## Project structure

```
tft-demo-web/
├── apps/
│   ├── web/         # Next.js frontend: profile form, community feed, auth pages
│   └── server/      # Express entrypoint: auth routes (sign-up/in/out, session) + tRPC
├── packages/
│   ├── ui/          # Shared shadcn/ui components and styles
│   ├── api/         # tRPC routers (profile, community), Zod schemas, shared option constants
│   ├── auth/        # JWT sign/verify, password hashing, cookie helpers (no DB, no framework)
│   └── db/          # Drizzle schema (alumni_profile + related tables), seed script
```

## Other available scripts

- `npm run check-types`: TypeScript project-references build across the monorepo
- `npm run db:studio`: Drizzle Studio, useful for inspecting saved profiles directly
- `npm run db:generate` / `db:migrate`: versioned migrations (not used by this exercise; see above)
