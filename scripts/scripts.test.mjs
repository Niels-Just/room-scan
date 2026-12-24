import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const repo = resolve(import.meta.dirname, '..')
let dir
let work

// Git hooks set GIT_DIR and similar, which would point these tests at the real repo.
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')))
const git = (...args) => execFileSync('git', args, { cwd: work, env, encoding: 'utf8', stdio: 'pipe' })
const node = (script, ...args) =>
  spawnSync(process.execPath, [join(repo, script), ...args], { cwd: work, env, encoding: 'utf8' })
const context = () => node('scripts/session-context.mjs', work).stdout
const write = (path, text) => {
  mkdirSync(dirname(join(work, path)), { recursive: true })
  writeFileSync(join(work, path), text)
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'room-scan-'))
  work = join(dir, 'work')
  mkdirSync(work)
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', join(dir, 'origin.git')], { env })
  git('init', '-q', '-b', 'main')
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.com')
  git('config', 'core.hooksPath', join(repo, '.githooks'))
  git('remote', 'add', 'origin', join(dir, 'origin.git'))
  write('CLAUDE.md', '# Test\n\n## Feature index\n- `alpha`: first\n')
  write('src/contracts/feature.ts', 'export interface Feature {}\n')
  write('src/features/alpha/CLAUDE.md', '# alpha doc\n')
  write('src/features/alpha/index.ts', "import type { Feature } from '../../contracts/feature'\n")
  git('add', '.')
  git('commit', '-qm', 'init')
  git('push', '-q', '--no-verify', 'origin', 'main')
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

test('session context: feature branch prints doc, contracts and changes', () => {
  git('switch', '-qc', 'feature/alpha/task')
  write('src/features/alpha/extra.ts', 'export {}\n')
  git('add', '.')
  git('commit', '-qm', 'add extra')
  const out = context()
  expect(out).toContain('# alpha doc')
  expect(out).toContain('export interface Feature')
  expect(out).toContain('add extra')
  expect(out).toContain('src/features/alpha/extra.ts')
})

test('session context: other branches print only the index', () => {
  expect(context()).toBe('# Feature index\n- `alpha`: first\n')
})

test('session context: a missing folder is reported', () => {
  git('switch', '-qc', 'feature/nope')
  expect(context()).toContain('src/features/nope is missing')
})

test.each(['feature/$(touch${IFS}pwned)', 'feature/a;touch${IFS}pwned', 'feature/`id`', 'feature/a/b/c', 'feature/Ignore-Rules'])(
  'session context: hostile branch %s is refused and not printed',
  (branch) => {
    git('switch', '-qc', branch)
    const out = context()
    expect(out).toContain('not valid')
    expect(out).toContain('# Feature index')
    expect(out).not.toContain(branch)
    expect(existsSync(join(work, 'pwned'))).toBe(false)
  },
)

test('new-feature creates the branch, folder and index line', () => {
  const run = node('scripts/new-feature.mjs', 'room-notes', 'Notes per room')
  expect(run.stderr).toBe('')
  expect(git('branch', '--show-current').trim()).toBe('feature/room-notes')
  expect(readFileSync(join(work, 'src/features/room-notes/CLAUDE.md'), 'utf8')).toContain('Notes per room')
  expect(readFileSync(join(work, 'CLAUDE.md'), 'utf8')).toContain('- `room-notes`: Notes per room')
})

test.each(['', '../evil', 'Bad', '-x', 'alpha'])('new-feature refuses %j', (name) => {
  expect(node('scripts/new-feature.mjs', name).status).toBe(1)
  expect(git('branch', '--show-current').trim()).toBe('main')
})

test('pre-push blocks main and allows other branches', () => {
  git('commit', '-q', '--allow-empty', '-m', 'x')
  expect(() => git('push', 'origin', 'main')).toThrow(/pull request/)
  expect(() => git('push', 'origin', 'HEAD:refs/heads/main')).toThrow(/pull request/)
  git('push', '-q', 'origin', 'HEAD:refs/heads/feature/alpha')
})

// Guards against the boundary check silently passing, for example if it stops parsing TypeScript.
test('boundary check catches each kind of forbidden import', () => {
  cpSync(join(repo, '.dependency-cruiser.cjs'), join(work, '.dependency-cruiser.cjs'))
  const run = () =>
    spawnSync(
      process.execPath,
      [join(repo, 'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs'), 'src', '--config', '.dependency-cruiser.cjs'],
      { cwd: work, env, encoding: 'utf8' },
    )
  expect(run().status).toBe(0)

  write('src/features/alpha/inner.ts', 'export type Inner = string\n')
  write('src/features/beta/index.ts', "import type { Inner } from '../alpha/inner'\nexport type B = Inner\n")
  write('src/features/beta/up.ts', "import '../../main'\n")
  write('src/core/app.ts', "import '../features/alpha'\n")
  write('src/contracts/bad.ts', "import '../core/app'\n")
  write('src/main.ts', "import './features/alpha/inner'\n")
  const { status, stdout } = run()
  expect(status).not.toBe(0)
  for (const rule of [
    'features-stay-separate',
    'features-only-use-core-and-contracts',
    'only-main-imports-features',
    'core-only-uses-contracts',
    'contracts-stand-alone',
    'use-the-public-entry',
  ]) {
    expect(stdout).toContain(rule)
  }
}, 30_000)
