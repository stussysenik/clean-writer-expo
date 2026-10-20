# Progress

Where: bootstrap complete and verified; T1 is next.

Done:

- Private repo `clean-writer-expo`.
- pnpm/Turbo/Biome workspace.
- Expo Router app with a paper editor.
- Pure core package with word, character, and line stats.
- Vitest coverage for the stats contract, including the no-`Intl.Segmenter` fallback.
- CI workflow for lint, typecheck, tests, and the web export.
- `pnpm check` passes: Biome 21 files, 2 typecheck tasks, 10 Vitest tests.
- `pnpm build` exports the web target: 1.1 MB JS, 3 files.
- `pnpm dev` starts Metro at `http://localhost:8081`.
- Exported web app renders in headless Chrome at 390x844; editor and live stats are present.
- GitHub Actions passes on `main`: install, check, and web export.

Next: T1 — boot the first slice in Expo Go on the phone.

Blocked:

- `/data-storage` is not mounted; the checkout is at `/data/clean-writer-expo`.
- iOS release waits on the Apple Developer account.
