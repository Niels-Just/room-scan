import type { Feature } from '../../contracts/feature'
import { startGuide } from './guide'
import { deviceStore } from './store'
import './style.css'

export const guidedCapture: Feature = {
  id: 'guided-capture',
  title: 'Guided capture',
  mount: (container) => startGuide(container, deviceStore),
}
