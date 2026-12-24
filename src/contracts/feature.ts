/** What every feature exposes to the app shell. */
export interface Feature {
  /** Same as the folder name in src/features/. */
  readonly id: string
  readonly title: string
  /** Render the feature into an empty container. */
  mount(container: HTMLElement): void
}
