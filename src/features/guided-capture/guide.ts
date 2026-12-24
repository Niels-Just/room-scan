import { saveCopies } from './save-copies'
import { steps, type Step } from './steps'
import type { Capture, CaptureStore, Phase } from './store'

type Screen = 'start' | 'summary' | number // a number is an index in `steps`

const phaseNames: Record<Phase, string> = { 'move-in': 'Move-in', 'move-out': 'Move-out' }

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

export function startGuide(container: HTMLElement, store: CaptureStore): void {
  let screen: Screen = 'start'
  let phase: Phase = 'move-in'
  let captures: Capture[] = []
  let previewUrls: string[] = []
  // Only for this visit: after a reload we can't know, so the reminder comes back.
  const copiedIds = new Set<number>()

  // A disabled fieldset blocks every control while an original is being saved.
  const controls = element('fieldset', { className: 'gc-controls' })
  const status = element('p', { className: 'gc-status' })
  status.setAttribute('role', 'status')
  container.classList.add('guided-capture')
  container.replaceChildren(controls, status)

  const button = (label: string, onclick: () => void) =>
    element('button', { type: 'button', textContent: label, onclick })

  /** Runs one action at a time and always tells the user if it failed. */
  async function perform(busyText: string, action: () => Promise<string>): Promise<void> {
    if (controls.disabled) return
    controls.disabled = true
    status.textContent = busyText
    let message: string
    try {
      message = await action()
    } catch (error) {
      message = `Something went wrong: ${error instanceof Error ? error.message : String(error)}`
    }
    controls.disabled = false
    render()
    status.textContent = message
  }

  function go(next: Screen): void {
    screen = next
    status.textContent = ''
    render()
    controls.querySelector<HTMLElement>('h3')?.focus()
  }

  function begin(next: Phase): void {
    void perform('Opening…', async () => {
      captures = await store.list(next)
      phase = next
      screen = 0
      return ''
    })
  }

  function addFiles(step: Step, files: File[]): void {
    if (files.length === 0) return
    void perform('Saving. Keep this page open…', async () => {
      // Ask the browser not to clear the originals when space runs low. It may refuse.
      await navigator.storage?.persist?.().catch(() => false)
      const failed: string[] = []
      for (const file of files) {
        try {
          await store.add(phase, step.id, file)
        } catch (error) {
          const full = error instanceof DOMException && error.name === 'QuotaExceededError'
          failed.push(`${file.name} (${full ? 'not enough space' : 'storage error'})`)
        }
      }
      captures = await store.list(phase)
      const saved = files.length - failed.length
      return failed.length > 0
        ? `NOT saved: ${failed.join(', ')}. ${saved} of ${files.length} saved.`
        : `${saved} saved on this phone.`
    })
  }

  function remove(capture: Capture): void {
    if (!window.confirm('Delete this original? This cannot be undone.')) return
    void perform('Deleting…', async () => {
      await store.remove(capture.id)
      captures = await store.list(phase)
      return 'Deleted.'
    })
  }

  function picker(label: string, accept: string, fromCamera: boolean, step: Step): HTMLElement {
    const input = element('input', { type: 'file', accept, multiple: !fromCamera })
    if (fromCamera) input.setAttribute('capture', 'environment')
    input.onchange = () => addFiles(step, [...(input.files ?? [])])
    return element('label', { className: 'gc-picker' }, label, input)
  }

  function preview(capture: Capture): HTMLElement {
    const url = URL.createObjectURL(capture.file)
    previewUrls.push(url)
    const added = new Date(capture.addedAt).toLocaleString()
    const media = capture.file.type.startsWith('video/')
      ? element('video', { src: url, controls: true, playsInline: true, preload: 'metadata' })
      : element('img', { src: url, alt: `Photo added ${added}` })
    const removeButton = button('Delete', () => remove(capture))
    removeButton.setAttribute('aria-label', `Delete file added ${added}`)
    return element('li', {}, media, element('small', {}, `Added ${added}`), removeButton)
  }

  const heading = (text: string) => element('h3', { textContent: text, tabIndex: -1 })
  const countFor = (step: Step) => captures.filter((capture) => capture.stepId === step.id).length

  function saveCopiesButton(): HTMLButtonElement {
    const save = button('Save copies', () => {
      void perform('Preparing copies…', async () => {
        const result = await saveCopies(captures)
        if (result === 'cancelled') return 'No copies were saved.'
        captures.forEach((capture) => copiedIds.add(capture.id))
        return 'Check that the copies arrived where you wanted them.'
      })
    })
    save.disabled = captures.length === 0
    return save
  }

  /** Shown from the first photo on, because the browser may delete the originals. */
  function copyReminder(): Node[] {
    const count = captures.filter((capture) => !copiedIds.has(capture.id)).length
    if (count === 0) return []
    return [
      element('div', { className: 'gc-warning' },
        element('p', {}, `${count} not copied yet. Your phone may delete originals that are only in this browser. Save copies before you leave the room.`),
        saveCopiesButton(),
      ),
    ]
  }

  function startScreen(): Node[] {
    return [
      heading('What are you documenting?'),
      element('p', {}, 'You will be guided through the room one step at a time. You can stop and continue later.'),
      element('div', { className: 'gc-actions' },
        button('Move-in', () => begin('move-in')),
        button('Move-out', () => begin('move-out')),
      ),
    ]
  }

  function stepScreen(index: number, step: Step): Node[] {
    const own = captures.filter((capture) => capture.stepId === step.id)
    return [
      element('p', {}, `${phaseNames[phase]} · Step ${index + 1} of ${steps.length}`),
      heading(step.title),
      element('p', {}, step.help),
      element('div', { className: 'gc-actions' },
        picker('Take photo', 'image/*', true, step),
        picker('Record video', 'video/*', true, step),
        picker('Choose existing', 'image/*,video/*', false, step),
      ),
      element('ul', { className: 'gc-previews' }, ...own.map(preview)),
      ...copyReminder(),
      element('div', { className: 'gc-actions' },
        button('Back', () => go(index === 0 ? 'start' : index - 1)),
        button(own.length > 0 ? 'Next' : 'Skip', () => go(index + 1 < steps.length ? index + 1 : 'summary')),
      ),
    ]
  }

  function summaryScreen(): Node[] {
    return [
      heading(`${phaseNames[phase]}: overview`),
      element('ul', { className: 'gc-summary' }, ...steps.map((step, index) => {
        const count = countFor(step)
        return element('li', {}, button(`${step.title}: ${count === 0 ? 'nothing yet' : count}`, () => go(index)))
      })),
      element('p', { className: 'gc-warning' },
        element('strong', {}, 'Save copies outside this app. '),
        'The originals are only in this browser. They are lost if you clear its data or lose the phone, and some browsers delete them if you do not visit for a while.',
      ),
      element('div', { className: 'gc-actions' },
        button('Back', () => go(steps.length - 1)),
        saveCopiesButton(),
        button('Finish', () => go('start')),
      ),
    ]
  }

  function render(): void {
    previewUrls.forEach((url) => URL.revokeObjectURL(url))
    previewUrls = []
    const step = typeof screen === 'number' ? steps[screen] : undefined
    if (typeof screen === 'number' && step) controls.replaceChildren(...stepScreen(screen, step))
    else controls.replaceChildren(...(screen === 'start' ? startScreen() : summaryScreen()))
  }

  render()
}
