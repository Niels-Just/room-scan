# defect-list

## Purpose
Let the student list defects in the room and export the list as a PDF.

## How it fits the project
Room Scan helps students in Denmark document a rented room at move-in and move-out.
It turns the evidence into a document the student can send to the landlord.

## Scope
- Adding, editing and removing defects
- Exporting the list as a PDF

## Non-goals
- Taking photos (`guided-capture`)
- Legal advice, or sending the PDF for the student

## Public interface
`index.ts` exports `defectList: Feature`.

## Contracts used
- `src/contracts/feature.ts`

## Key decisions
- None yet. How defects refer to photos needs a shared contract.

## Status
Skeleton only: it shows a placeholder.

## How to test
`npx vitest run src/features/defect-list`
