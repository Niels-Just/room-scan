export type Phase = 'move-in' | 'move-out'

export interface Capture {
  readonly id: number
  readonly phase: Phase
  readonly stepId: string
  /** The original file, exactly as the browser delivered it. Never re-encode it. */
  readonly file: File
  /** When it was added, in UTC, from the phone's own clock. */
  readonly addedAt: string
  /** Fingerprint of the original, or null if it could not be calculated. */
  readonly sha256: string | null
}

export interface CaptureStore {
  /** Resolves only once the original is safely stored. */
  add(phase: Phase, stepId: string, file: File): Promise<void>
  list(phase: Phase): Promise<Capture[]>
  remove(id: number): Promise<void>
}

// ponytail: Web Crypto needs the whole file in memory, so larger files get no fingerprint.
// Use a streaming SHA-256 library if long videos need one.
const MAX_HASH_BYTES = 100 * 1024 * 1024

export async function fingerprint(file: File): Promise<string | null> {
  // crypto.subtle is missing on plain http, for example when testing over the local network.
  if (file.size > MAX_HASH_BYTES || !globalThis.crypto?.subtle) return null
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('room-scan-guided-capture', 1)
    request.onupgradeneeded = () => {
      request.result
        .createObjectStore('captures', { keyPath: 'id', autoIncrement: true })
        .createIndex('phase', 'phase')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (captures: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction('captures', mode, { durability: 'strict' })
      const request = action(transaction.objectStore('captures'))
      // Wait for the transaction, not the request: a full disk can still abort it afterwards.
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () => reject(transaction.error ?? new Error('Storage was interrupted'))
    })
  } finally {
    db.close()
  }
}

export const deviceStore: CaptureStore = {
  async add(phase, stepId, file) {
    const capture: Omit<Capture, 'id'> = {
      phase,
      stepId,
      file,
      addedAt: new Date().toISOString(),
      sha256: await fingerprint(file),
    }
    await run('readwrite', (captures) => captures.add(capture))
  },
  list: (phase) =>
    run<Capture[]>('readonly', (captures) => captures.index('phase').getAll(phase)),
  async remove(id) {
    await run('readwrite', (captures) => captures.delete(id))
  },
}
