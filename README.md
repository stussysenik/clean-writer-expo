# Clean Writer — Expo

Universal port of [clean-writer](https://github.com/stussysenik/clean-writer): one Expo Router app for Android and web. iOS is web-only until an Apple Developer account exists.

The first slice is deliberately small: a paper editor that counts words, characters, and lines from `@clean-writer/core`. Storage, themes, and syntax highlighting follow in [TASKS.md](./TASKS.md).

## Requirements

- Node 22 LTS (CI pins 22; Node 23.8 passes the project checks, but `expo-doctor` warns on Node 23)
- pnpm 10.33 (`corepack enable`)
- Expo Go on a phone, SDK 57
- Phone and laptop on the same network

## Run

```bash
pnpm install
pnpm dev
```

Scan the QR code with Expo Go. For the browser:

```bash
pnpm web
```

Build the static web export:

```bash
pnpm build
```

## Verify

| Command | Proves |
| --- | --- |
| `pnpm lint` | Biome formatting and lint rules pass |
| `pnpm typecheck` | App and core compile under strict TypeScript |
| `pnpm test` | Core behavior is covered by Vitest |
| `pnpm check` | All three gates above |
| `pnpm build` | Expo can bundle the universal web target |

## Layout

```text
apps/app/        Expo Router app; Android and web output
packages/core/   Pure TypeScript: stats, theme tokens, future domain logic
docs/            Architecture, decisions, and reference notes
```

## Constraints

- **Expo Go only.** Do not add native modules or config plugins without an ADR and an Expo Go compatibility check against the SDK 57 docs.
- **SDK 57 is pinned.** The installed Expo Go is known to run 57. Do not upgrade until the phone's Expo Go version is verified.
- **Core stays platform-free.** `packages/core` may not import React, React Native, Expo, or DOM APIs.
- **One universal app.** The editor is the only planned platform-specific module. Web and native share the shell, state, and core.
- **iOS release is blocked.** Do not treat an iOS binary as a deliverable until the Apple Developer account exists; the web export is the interim path.

## Docs

- [TASKS.md](./TASKS.md) — ordered work and acceptance criteria
- [PROGRESS.md](./PROGRESS.md) — current state
- [JOURNAL.md](./JOURNAL.md) — append-only decisions and context
- [AGENTS.md](./AGENTS.md) — repo rules for agents
- [docs/architecture.md](./docs/architecture.md) — boundaries and data flow
- [docs/adr/0001-universal-expo-monorepo.md](./docs/adr/0001-universal-expo-monorepo.md) — stack decision
