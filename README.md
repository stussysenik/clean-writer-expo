# Clean Writer — Expo

Universal port of [clean-writer](https://github.com/stussysenik/clean-writer): one Expo Router app for Android and web. iOS is web-only until an Apple Developer account exists.

The port keeps the web app's design system — Syntax and Paper themes, Space Mono chrome, Courier Prime page, twelve word-class inks, the golden-ratio spacing scale, the word-count receipt, the bookmark rail, and the writing voice. Only the crop factor changed: chrome sits in a real bar instead of floating over text, panels became sheets, and the rail's hit area grew to a thumb.

## What is here

- **No-delete editing** — the core mechanism. Backspace and Delete are refused; typing over a selection inserts before it instead of replacing it. Words only leave the page through Strike → Clean.
- **Write / Journal / Novel** workstations with one shared buffer model.
- **Live word-class highlighting**: nouns, pronouns, verbs, adjectives, adverbs, prepositions, conjunctions, articles, interjections, URLs, numbers, hashtags. Toggle an ink or hold a chip to solo it.
- **Focus modes**: word, sentence, paragraph. Everything outside the current unit recedes.
- **Typewriter scrolling** at the web app's 38.2% sweet spot.
- **Strikethrough writing tools**: strike the selection, merge adjacent strikes, clean the page.
- **Word-count receipt** with a per-word-class tally and reading time.
- **Markdown preview**, typed the same way as the web app.
- **Documents, dated journal entries, and novels made of chapters**, persisted on device.
- **Command palette**, themes, page faces, type size, leading, tracking, plain-text mode, export.

## Requirements

- Node 22 LTS (CI pins 22)
- pnpm 10.33 (this machine: `npm i -g pnpm@10.33.0`; `corepack enable` where node still bundles corepack)
- Expo Go on a phone, SDK 58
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
  app/           Router entry and root layout
  src/components Chrome, rail, editor, sheets, preview
  src/state/     WriterProvider: documents, journal, settings, persistence
  src/lib/       Fonts, storage, keyboard hook
packages/core/   Pure TypeScript: themes, tokens, stats, syntax, focus, markdown
docs/            Architecture and decisions
```

## Design constraints

- **Expo Go only.** No native modules or config plugins without an ADR and an Expo Go check against the SDK 58 docs.
- **SDK 58 is pinned.** The installed Expo Go is known to run 58.
- **Core stays platform-free.** `packages/core` imports no React, React Native, Expo, or DOM.
- **One universal app.** The editor surface is the only platform-specific module.
- **One type size while editing.** Heading sizes only change in preview, so the transparent input never drifts from the colored page.
- **iOS release is blocked** by the Apple Developer account; the web export is the interim path.

## Docs

- [TASKS.md](./TASKS.md) — ordered work and acceptance criteria
- [PROGRESS.md](./PROGRESS.md) — current state and what is unverified
- [JOURNAL.md](./JOURNAL.md) — append-only decisions and rejected paths
- [AGENTS.md](./AGENTS.md) — repo rules for agents
- [docs/architecture.md](./docs/architecture.md) — boundaries and data flow
- [docs/adr/0001-universal-expo-monorepo.md](./docs/adr/0001-universal-expo-monorepo.md) — stack decision
- [docs/adr/0002-native-editor-surface.md](./docs/adr/0002-native-editor-surface.md) — editor decision
