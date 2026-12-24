// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from 'vitest'
import { guidedCapture } from '.'
import { startGuide } from './guide'
import { steps } from './steps'
import type { Capture, CaptureStore } from './store'

let container: HTMLElement
let saved: Capture[]
let store: CaptureStore

beforeEach(() => {
  URL.createObjectURL = () => 'blob:synthetic'
  URL.revokeObjectURL = () => {}
  container = document.createElement('div')
  saved = []
  store = {
    add: async (phase, stepId, file) => {
      saved.push({ id: saved.length + 1, phase, stepId, file, addedAt: '2030-01-01T10:00:00.000Z', sha256: null })
    },
    list: async (phase) => saved.filter((capture) => capture.phase === phase),
    remove: async (id) => void (saved = saved.filter((capture) => capture.id !== id)),
  }
})

const click = (label: string) =>
  [...container.querySelectorAll('button')].find((button) => button.textContent === label)!.click()
const title = () => container.querySelector('h3')?.textContent
const status = () => container.querySelector('[role=status]')?.textContent
const pick = (...names: string[]) => {
  const input = container.querySelector('input')!
  Object.defineProperty(input, 'files', { value: names.map((name) => new File(['x'], name, { type: 'image/jpeg' })) })
  input.dispatchEvent(new Event('change'))
}

test('walks through every step and lists what is missing', async () => {
  startGuide(container, store)
  click('Move-out')
  await vi.waitFor(() => expect(title()).toBe(steps[0]!.title))
  pick('a.jpg')
  await vi.waitFor(() => expect(status()).toBe('1 saved on this phone.'))
  expect(saved[0]).toMatchObject({ phase: 'move-out', stepId: steps[0]!.id })
  expect(container.querySelectorAll('img')).toHaveLength(1)

  click('Next')
  for (let i = 1; i < steps.length; i++) click('Skip')
  expect(title()).toBe('Move-out: overview')
  expect(container.textContent).toContain('Whole room: 1')
  expect(container.textContent).toContain('Walls: nothing yet')
})

test('never reports a file as saved when storing it failed', async () => {
  const add = store.add
  store.add = async (phase, stepId, file) => {
    if (file.name === 'big.jpg') throw new DOMException('full', 'QuotaExceededError')
    await add(phase, stepId, file)
  }
  startGuide(container, store)
  click('Move-in')
  await vi.waitFor(() => expect(title()).toBe(steps[0]!.title))
  pick('ok.jpg', 'big.jpg')
  await vi.waitFor(() => expect(status()).toContain('NOT saved: big.jpg (not enough space). 1 of 2 saved.'))
})

test('reminds to save copies from the first photo until every photo is copied', async () => {
  const reminder = () => container.querySelector('.gc-warning')?.textContent ?? ''
  const share = vi.fn<(data: { files: File[] }) => Promise<void>>()
  Object.assign(navigator, { canShare: () => true, share })
  startGuide(container, store)
  click('Move-in')
  await vi.waitFor(() => expect(title()).toBe(steps[0]!.title))
  expect(reminder()).toBe('')
  pick('a.jpg')
  await vi.waitFor(() => expect(reminder()).toContain('1 not copied yet'))
  click('Next')
  expect(reminder()).toContain('1 not copied yet')

  share.mockRejectedValueOnce(new DOMException('closed', 'AbortError'))
  click('Save copies')
  await vi.waitFor(() => expect(status()).toBe('No copies were saved.'))
  expect(reminder()).toContain('1 not copied yet')

  share.mockResolvedValueOnce()
  click('Save copies')
  await vi.waitFor(() => expect(reminder()).toBe(''))
  expect(share.mock.lastCall![0].files).toHaveLength(2) // the photo and the list
  pick('b.jpg')
  await vi.waitFor(() => expect(reminder()).toContain('1 not copied yet'))
})

test('deletes an original only after confirmation', async () => {
  await store.add('move-in', steps[0]!.id, new File(['x'], 'a.jpg', { type: 'image/jpeg' }))
  startGuide(container, store)
  click('Move-in')
  await vi.waitFor(() => expect(container.querySelectorAll('img')).toHaveLength(1))
  window.confirm = () => false
  click('Delete')
  expect(saved).toHaveLength(1)
  window.confirm = () => true
  click('Delete')
  await vi.waitFor(() => expect(status()).toBe('Deleted.'))
  expect(saved).toHaveLength(0)
})

test('shows an error when the browser has no storage', async () => {
  guidedCapture.mount(container) // jsdom has no IndexedDB
  click('Move-in')
  await vi.waitFor(() => expect(status()).toContain('Something went wrong'))
})

test('step ids are unique', () => {
  expect(new Set(steps.map((step) => step.id)).size).toBe(steps.length)
})
