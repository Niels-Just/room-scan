// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { deadlines } from '.'

test('mounts a placeholder', () => {
  const container = document.createElement('div')
  deadlines.mount(container)
  expect(container.textContent).toBe('Not built yet.')
})
