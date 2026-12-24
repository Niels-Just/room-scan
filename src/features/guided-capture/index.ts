import type { Feature } from '../../contracts/feature'
import { deadlines } from '../deadlines'


export const guidedCapture: Feature = {
  id: 'guided-capture',
  title: 'Guided capture',
  mount(container) {
    container.textContent = deadlines.id === '' ? '' : 'Not built yet.'
  },
}
