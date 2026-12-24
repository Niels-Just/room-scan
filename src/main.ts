// Composition root: the only file that may import features.
import { startApp } from './core/app'
import { comparison } from './features/comparison'
import { deadlines } from './features/deadlines'
import { defectList } from './features/defect-list'
import { guidedCapture } from './features/guided-capture'

const root = document.getElementById('app')
if (!root) throw new Error('Missing #app element')
startApp(root, [guidedCapture, defectList, deadlines, comparison])
