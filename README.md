# Storyloom

The private `Amisha0612/Storyloom` repository is the source of truth for Storyloom Cloud. The application lives in `src/`. Production releases use a tested commit from `main` and the existing Vercel project `storyloom-cloud`.

The original V30 production source is preserved in commit `a6a8d0e408dd5e47e8340da93af51a6cd3d0b7e1`. All 566 files in its `src/` directory match the deployment upload.

## Verify a release

Use Node.js 22 and a clean checkout. The V30 preparation scripts generate application modules and run the regression suite, so run the full build in a disposable worktree. From `src/` run:

```sh
npm install --ignore-scripts --omit=dev --no-audit --no-fund
sh -ec "$(node -p "require('./vercel.json').buildCommand")"
```

With Playwright and Chromium available, run `node tests/check-reading-navigation.cjs dist/index.html`. Set `CHROMIUM_PATH` when using a separately installed Chromium executable.

Vercel supplies production credentials for the existing Turso database. The release step checks reviewed catalogue pairs and copies missing public metadata inside a transaction. Account and reading-history tables are outside this operation.
