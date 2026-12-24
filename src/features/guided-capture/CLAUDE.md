# guided-capture

## Purpose
Guide the student through photographing a room step by step, so nothing important is missed.

## How it fits the project
Room Scan helps students in Denmark document a rented room at move-in and move-out.
It produces the original dated photos and videos that the rest of the project relies on as evidence.

## Scope
- A step-by-step list of what to photograph in a room
- Taking or choosing photos and video, and keeping the originals with their dates

## Non-goals
- Listing or describing defects (`defect-list`)
- Comparing move-in with move-out (`comparison`)
- Gaussian splats, which are an optional later extra

## Public interface
`index.ts` exports `guidedCapture: Feature`.

## Contracts used
- `src/contracts/feature.ts`

## Key decisions
- Originals are never altered or recompressed, because they are the evidence.

## Status
Skeleton only: it shows a placeholder.

## How to test
`npx vitest run src/features/guided-capture`
