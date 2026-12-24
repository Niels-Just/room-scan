// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { defectList } from '.'

test('mounts a placeholder', () => {
  const container = document.createElement('div')
  defectList.mount(container)
  expect(container.textContent).toBe('Not built yet.')
})
