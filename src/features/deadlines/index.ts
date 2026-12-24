import type { Feature } from '../../contracts/feature'

export const deadlines: Feature = {
  id: 'deadlines',
  title: 'Deadlines',
  mount(container) {
    container.textContent = 'Not built yet.'
  },
}
