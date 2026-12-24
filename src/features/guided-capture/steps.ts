export interface Step {
  /** Stored with every capture. Never rename or reuse an id. */
  readonly id: string
  readonly title: string
  readonly help: string
}

export const steps: readonly Step[] = [
  { id: 'overview', title: 'Whole room', help: 'Stand in the doorway and photograph the whole room. Then do the same from the opposite corner.' },
  { id: 'walls', title: 'Walls', help: 'Photograph each wall straight on. Take a close-up of every hole, mark or stain.' },
  { id: 'floor', title: 'Floor', help: 'Photograph the whole floor, then scratches, stains and loose boards up close.' },
  { id: 'ceiling', title: 'Ceiling', help: 'Photograph the ceiling and its corners. Look for damp, mould and cracks.' },
  { id: 'windows', title: 'Windows', help: 'Photograph the glass, frames, sills and handles. Include any condensation or mould.' },
  { id: 'door', title: 'Door and lock', help: 'Photograph both sides of the door, the frame, the lock and the keys you received.' },
  { id: 'heating-power', title: 'Heating and electricity', help: 'Photograph radiators, sockets, switches and lamps.' },
  { id: 'furniture', title: 'Furniture and fittings', help: 'Photograph everything that belongs to the landlord, inside and out. Skip this if there is nothing.' },
  { id: 'meters', title: 'Meters', help: 'Photograph each meter so that both the reading and the meter number are sharp. Skip this if you have none.' },
  { id: 'video', title: 'Video walk-through', help: 'Record one slow, steady video around the room. Keep it under a minute or two.' },
]
