# deadlines

## Purpose
Remind the student of the legal deadlines around moving in and moving out.

## How it fits the project
Room Scan helps students in Denmark document a rented room at move-in and move-out.
Evidence only helps if the student acts in time.

## Scope
- Working out deadlines from the move-in and move-out dates
- Showing reminders

## Non-goals
- Legal advice
- Rules for countries other than Denmark

## Public interface
`index.ts` exports `deadlines: Feature`.

## Contracts used
- `src/contracts/feature.ts`

## Key decisions
- No deadline is implemented yet. TODO: find and cite an official Danish source for each one before adding it.

## Status
Skeleton only: it shows a placeholder.

## How to test
`npx vitest run src/features/deadlines`
