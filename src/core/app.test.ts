// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { startApp } from './app'

test('mounts every feature in its own section', () => {
  const root = document.createElement('main')
  startApp(root, [
    { id: 'one', title: 'One', mount: (el) => void (el.textContent = 'first') },
    { id: 'two', title: 'Two', mount: (el) => void (el.textContent = 'second') },
  ])
  expect(root.querySelector('#one div')?.textContent).toBe('first')
  expect(root.querySelector('#two h2')?.textContent).toBe('Two')
})
