// Usage: npm run new-feature -- <name> ["one-line purpose"]
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const fail = (message) => {
  console.error(`new-feature: ${message}`)
  process.exit(1)
}

const [name = '', purpose = 'TODO: one sentence on what this feature does for the student.'] =
  process.argv.slice(2)
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) || name.length > 50) {
  fail('use a short kebab-case name, for example: npm run new-feature -- room-notes "Notes per room"')
}
if (/[\r\n]/.test(purpose)) fail('the purpose must be a single line')

process.chdir(git('rev-parse', '--show-toplevel'))
if (git('status', '--porcelain')) fail('commit or stash your changes first')

const branch = `feature/${name}`
const dir = `src/features/${name}`
git('fetch', '--quiet', 'origin', 'main')
if (git('ls-tree', 'origin/main', dir)) {
  fail(
    `${dir} already exists. To work on it, run:\n` +
      `  git switch --no-track -c ${branch}/<task> origin/main`,
  )
}
if (existsSync(resolve(dir))) fail(`${dir} already exists locally`)
try {
  git('switch', '--quiet', '--no-track', '-c', branch, 'origin/main')
} catch {
  fail(`could not create the branch ${branch}, see the git message above`)
}

const camel = name.replace(/-(.)/g, (_, c) => c.toUpperCase())
const title = (name[0].toUpperCase() + name.slice(1)).replaceAll('-', ' ')

mkdirSync(dir, { recursive: true })
writeFileSync(
  `${dir}/index.ts`,
  `import type { Feature } from '../../contracts/feature'

export const ${camel}: Feature = {
  id: '${name}',
  title: '${title}',
  mount(container) {
    container.textContent = 'Not built yet.'
  },
}
`,
)
writeFileSync(
  `${dir}/index.test.ts`,
  `// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { ${camel} } from '.'

test('mounts a placeholder', () => {
  const container = document.createElement('div')
  ${camel}.mount(container)
  expect(container.textContent).toBe('Not built yet.')
})
`,
)
writeFileSync(
  `${dir}/CLAUDE.md`,
  `# ${name}

## Purpose
${purpose}

## How it fits the project
Room Scan helps students in Denmark document a rented room at move-in and move-out.
TODO: what this feature adds to that.

## Scope
- TODO

## Non-goals
- TODO

## Public interface
\`index.ts\` exports \`${camel}: Feature\`.

## Contracts used
- \`src/contracts/feature.ts\`

## Key decisions
- None yet.

## Status
Skeleton only. Not yet added to \`src/main.ts\`.

## How to test
\`npx vitest run ${dir}\`
`,
)

// Add the feature to the index in the root CLAUDE.md.
const rootDoc = readFileSync('CLAUDE.md', 'utf8')
writeFileSync('CLAUDE.md', `${rootDoc.trimEnd()}\n- \`${name}\`: ${purpose}\n`)

console.log(`Created ${branch} and ${dir}.
Next:
  1. Fill in the TODOs in ${dir}/CLAUDE.md and the index line in CLAUDE.md.
  2. Add ${camel} to src/main.ts when it should appear in the app.`)
