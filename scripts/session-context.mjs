// SessionStart hook: prints context for the feature that the current branch belongs to.
// The branch name is untrusted: it is matched against a strict pattern before use, git runs
// without a shell, and a name that does not match is never printed.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(process.argv[2] ?? dirname(dirname(fileURLToPath(import.meta.url))))

const MAX_LINES = 30
const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*'
const FEATURE_BRANCH = new RegExp(`^feature/(${SLUG})(?:/${SLUG})?$`)

function git(...args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

function shorten(text) {
  const lines = text.split('\n')
  if (lines.length <= MAX_LINES) return text || '(none)'
  return [...lines.slice(0, MAX_LINES), `... and ${lines.length - MAX_LINES} more`].join('\n')
}

function printIndex() {
  const index = readFileSync('CLAUDE.md', 'utf8').split('## Feature index\n')[1]
  console.log(`# Feature index\n${index?.trim() ?? '(missing from CLAUDE.md)'}`)
}

function printFeature(name) {
  const dir = `src/features/${name}`
  if (!existsSync(dir)) {
    console.log(`This branch is for the feature "${name}", but the folder ${dir} is missing.`)
    return
  }
  console.log(`# Current feature: ${name}\nStay inside ${dir}.\n`)
  const doc = join(dir, 'CLAUDE.md')
  console.log(existsSync(doc) ? readFileSync(doc, 'utf8') : `${doc} is missing.`)

  const contracts = new Set()
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue
    const code = readFileSync(join(dir, file), 'utf8')
    for (const [, contract] of code.matchAll(/['"](?:\.\.\/)+contracts\/([\w-]+)['"]/g)) {
      contracts.add(contract)
    }
  }
  console.log('# Contracts used')
  if (contracts.size === 0) console.log('(none)')
  for (const contract of [...contracts].sort()) {
    const file = `src/contracts/${contract}.ts`
    console.log(`## ${file}`)
    console.log(existsSync(file) ? '```ts\n' + readFileSync(file, 'utf8') + '```' : '(missing)')
  }

  const main = git('rev-parse', '--verify', '--quiet', 'origin/main') ? 'origin/main' : 'main'
  const base = git('merge-base', main, 'HEAD')
  console.log(`\n# Compared with ${main}`)
  if (!base) {
    console.log('(could not compare)')
    return
  }
  console.log(`## Commits\n${shorten(git('log', '--oneline', `${base}..HEAD`))}`)
  console.log(`## Changed files, including uncommitted\n${shorten(git('diff', '--name-status', base))}`)
  const untracked = git('ls-files', '--others', '--exclude-standard')
  if (untracked) console.log(`## Untracked files\n${shorten(untracked)}`)
}

const branch = git('symbolic-ref', '--short', 'HEAD')
const name = FEATURE_BRANCH.exec(branch)?.[1]
if (name) {
  printFeature(name)
} else {
  if (branch.startsWith('feature/')) {
    console.log('The branch name is not valid. Use feature/<name> or feature/<name>/<task> in kebab-case.\n')
  }
  printIndex()
}
