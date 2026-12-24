/** Module rules. See "Module rules" in CLAUDE.md. */
module.exports = {
  forbidden: [
    {
      name: 'features-stay-separate',
      comment: 'A feature may not import another feature. Share through src/contracts or src/core.',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/' },
      to: { path: '^src/features/', pathNot: '^src/features/$1/' },
    },
    {
      name: 'features-only-use-core-and-contracts',
      severity: 'error',
      from: { path: '^src/features/' },
      to: { path: '^src/', pathNot: '^src/(features|core|contracts)/' },
    },
    {
      name: 'only-main-imports-features',
      comment: 'src/main.ts is the only composition root.',
      severity: 'error',
      from: { path: '^src/', pathNot: '^src/(main\\.ts$|features/)' },
      to: { path: '^src/features/' },
    },
    {
      name: 'use-the-public-entry',
      comment: 'Import a feature through its index.ts only.',
      severity: 'error',
      from: { path: '^src/main\\.ts$' },
      to: { path: '^src/features/', pathNot: '^src/features/[^/]+/index\\.ts$' },
    },
    {
      name: 'core-only-uses-contracts',
      severity: 'error',
      from: { path: '^src/core/' },
      to: { path: '^src/', pathNot: '^src/(core|contracts)/' },
    },
    {
      name: 'contracts-stand-alone',
      severity: 'error',
      from: { path: '^src/contracts/' },
      to: { path: '^src/', pathNot: '^src/contracts/' },
    },
    { name: 'no-unresolvable', severity: 'error', from: {}, to: { couldNotResolve: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true, // also catch `import type`
  },
}
