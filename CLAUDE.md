# Room Scan

Mobile web app that helps students in Denmark document a rented room at move-in and
move-out, so they can challenge unfair landlord claims. The original dated photos and
videos are the evidence: never alter, recompress or overwrite an original. A Gaussian
splat is an optional later extra, never the evidence.

The app must work on older phones without LiDAR. Never require LiDAR or another depth
sensor for any feature, including the splat.

## Architecture
TypeScript and Vite, no UI framework yet.
- `src/main.ts`: composition root, the only file that connects features to the app.
- `src/core/`: app shell and shared code. Keep it small.
- `src/contracts/`: shared types and interfaces.
- `src/features/<name>/`: one feature with its code, tests, `CLAUDE.md` and a single
  public entry, `index.ts`.

## Module rules
Checked by `npm run boundaries`, which fails CI.
- Features may import from core and contracts, never from each other.
- Core may import contracts, never features. Contracts import nothing else in `src/`.
- Only `src/main.ts` imports features, and only through their `index.ts`.

## Working in a feature
- The branch name gives the current feature. A SessionStart hook prints its context.
- Stay inside `src/features/<name>/`. Don't read other features unless the user asks.
- Flag any change to `src/core/` or `src/contracts/` to the user before making it, and
  explain it in the pull request, because it can affect every feature.
- When a feature's behaviour or interface changes, update its `CLAUDE.md` in the same
  pull request.

## Data and legal rules
- Never commit real room photos, videos, addresses or contracts. Use synthetic data in
  `__fixtures__/`, with file names starting `synthetic-`.
- Never state a legal deadline or rule from memory. Cite an official Danish source.

## Commands
- `npm run dev`: start the app
- `npm run check`: lint, type check, tests, build and boundaries, as in CI
- `npx vitest run src/features/<name>`: test one feature
- `npm run new-feature -- <name> "purpose"`: new branch, folder and `CLAUDE.md`

## Git workflow
- `main` is protected. Every change goes through a pull request with `ci-ok` green and
  the branch up to date. Squash merge only.
- Branches: `feature/<name>` or `feature/<name>/<task>`, where `<name>` matches the folder.
  Git can't hold both forms for the same name at once, so delete one before using the other.
- Work on an existing feature:
  `git fetch && git switch --no-track -c feature/<name>/<task> origin/main`
- Never push to `main`, skip hooks or weaken a check or ruleset to get a change through.

## Feature index
- `guided-capture`: step-by-step guide for photographing a room
- `defect-list`: list of defects, exported as a PDF
- `deadlines`: reminders for legal deadlines
- `comparison`: move-in and move-out photos side by side
