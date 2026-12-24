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

## Files
- `steps.ts`: the steps and their help text
- `guide.ts`: all screens
- `store.ts`: originals in IndexedDB
- `save-copies.ts`: share or download copies

## Key decisions
- Originals are never altered or recompressed, because they are the evidence. The `File`
  is stored as the browser delivered it, with the time it was added and a SHA-256.
- A file counts as saved only when the database transaction has completed.
- Capture uses `<input type="file" capture>`, so no camera permission or depth sensor.
- Step ids are stored with every capture: never rename or reuse one.
- Move-in or move-out is asked every time, so photos don't end up in the wrong set.
- Storage is private to this feature. `comparison` and `defect-list` will need a contract.

## Known limits
- The added time comes from the phone's clock and the SHA-256 is stored next to the file.
  They help spot a changed file, but don't prove when a photo was taken.
- Browser storage can be cleared, and Safari did not grant persistent storage in the iOS 26
  simulator. Every step therefore shows a reminder while photos have not been copied. It
  only knows about copies made during this visit, and can't check that they arrived.
- Files over 100 MB get no SHA-256. Without https, no file does.
- One room per browser.
- The phone may convert a file before the browser gets it. Not yet tested on real phones.

## Status
First version works: all steps, saving, deleting, overview and saving copies.
Checked in desktop Chrome at phone size and in Safari in the iOS 26 simulator, not on a
real iPhone or Android phone.

## How to test
`npx vitest run src/features/guided-capture`
