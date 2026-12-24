// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { comparison } from '.'

test('mounts a placeholder', () => {
  const container = document.createElement('div')
  comparison.mount(container)
  expect(container.textContent).toBe('Not built yet.')
})
