// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { guidedCapture } from '.'

test('mounts a placeholder', () => {
  const container = document.createElement('div')
  guidedCapture.mount(container)
  expect(container.textContent).toBe('Not built yet.')
})
