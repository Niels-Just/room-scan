import type { Capture } from './store'

/** Copies with unique, readable names, plus a list of dates and fingerprints. Bytes are unchanged. */
export function toFiles(captures: readonly Capture[]): File[] {
  const lines = ['file\tadded (UTC, phone clock)\tSHA-256']
  const files = captures.map(({ id, phase, stepId, file, addedAt, sha256 }) => {
    const name = `${phase}_${stepId}_${addedAt.slice(0, 10)}_${id}_${file.name}`
    lines.push(`${name}\t${addedAt}\t${sha256 ?? 'not calculated'}`)
    return new File([file], name, { type: file.type, lastModified: file.lastModified })
  })
  const list = new File([lines.join('\n') + '\n'], 'room-scan-list.txt', { type: 'text/plain' })
  return [...files, list]
}

/** Opens the share sheet, or downloads the files where sharing is not supported. */
export async function saveCopies(captures: readonly Capture[]): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const files = toFiles(captures)
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // Anything else, such as too many files for the share sheet: download instead.
    }
  }
  for (const file of files) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = file.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
    // Browsers drop downloads that start at the same moment.
    await new Promise((resolve) => setTimeout(resolve, 300))
  }
  return 'downloaded'
}
