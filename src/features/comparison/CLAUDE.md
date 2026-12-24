# comparison

## Purpose
Show move-in and move-out photos of the same place side by side.

## How it fits the project
Room Scan helps students in Denmark document a rented room at move-in and move-out.
It shows what changed during the tenancy, and what was already there.

## Scope
- Matching move-in and move-out photos
- Showing them side by side with their dates

## Non-goals
- Taking photos (`guided-capture`)
- Deciding automatically who is responsible for damage

## Public interface
`index.ts` exports `comparison: Feature`.

## Contracts used
- `src/contracts/feature.ts`

## Key decisions
- None yet. How photos are shared needs a contract with `guided-capture`.

## Status
Skeleton only: it shows a placeholder.

## How to test
`npx vitest run src/features/comparison`
