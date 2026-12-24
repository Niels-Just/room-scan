import type { Feature } from '../contracts/feature'

/** Render the app shell with one section per feature. */
export function startApp(root: HTMLElement, features: readonly Feature[]): void {
  const heading = document.createElement('h1')
  heading.textContent = 'Room Scan'
  root.replaceChildren(heading)

  for (const feature of features) {
    const section = document.createElement('section')
    section.id = feature.id
    const title = document.createElement('h2')
    title.textContent = feature.title
    const container = document.createElement('div')
    section.append(title, container)
    root.append(section)
    feature.mount(container)
  }
}
