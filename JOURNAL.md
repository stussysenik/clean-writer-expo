# Journal

Append-only. New entries go at the bottom. A changed mind is a new entry that marks the old one superseded; history is not rewritten.

## 2026-10-20 — Charter: clean-writer-expo

First deliverable: the app boots in Expo Go, accepts text, and shows word, character, and line counts from `@clean-writer/core`. No persistence, sync, or highlighting yet.

The source is `stussysenik/clean-writer`, a Vite/React PWA with a DOM editor. The port must preserve the writing behavior, not the DOM implementation. Earlier ports (`clean-writer-mobile` SwiftUI, Nuxt, Qt, TUI, Elm, Gleam, Redwood, Ruby) are reference experiments, not dependencies.

## 2026-10-20 — Repository and stack

- New private repo `clean-writer-expo`. The earlier proposal to promote `clean-writer` into a monorepo was rejected by the owner; the source web app stays untouched.
- One universal Expo app (`apps/app`), not a permanent mobile app plus a separate web app. Expo Router exports Android and web from one component tree.
- SDK 57 is pinned because the owner's Expo Go is known to run 57 from `mymind-clone-web-expo` and `real-time-audio-expo`. SDK 58 store availability was not confirmed.
- pnpm workspaces + Turbo + Biome mirror the working `mymind-clone-web-expo` setup. Bun was not selected; the source app's Bun lockfile is not a reason to add a second package manager here.
- The editor is the expected platform split: DOM editor on web, React Native or WebView on native. The shell, state, themes, and stats stay shared. T3 decides the native editor.

Rejected:

- Flutter: cannot run in Expo Go; needs Android SDK/Gradle locally; no iOS build on Linux.
- Bare React Native: cannot run in Expo Go; loses the Expo SDK runtime.
- Permanent Vite web + Expo mobile split: duplicates the shell and UI, and drifts.
- SDK 58 now: unverified against the installed Expo Go.
- Promoting `clean-writer` into this monorepo: owner chose a separate repo.

## 2026-10-20 — Open questions

- Native editor strategy: `TextInput` vs `react-native-webview` vs a custom surface. Decide with T3's acceptance tests.
- PWA/offline parity: Expo web is not a PWA out of the box. T5 decides whether the web target gets a manifest and service worker.
- iOS release remains blocked by the Apple Developer account. The web export is the interim iOS path.
- `/data-storage` is not mounted on the build machine. Work lives at `/data/clean-writer-expo` until that path exists; moving it is a filesystem move, not a repo change.

## 2026-10-20 — Bootstrap verified

- `pnpm check` passes: Biome 21 files, 2 typecheck tasks, 10 Vitest tests. The added test stubs out `Intl.Segmenter` to exercise the Hermes fallback.
- `pnpm build` exports the web target: 1.1 MB JS, `index.html`, and metadata. Headless Chrome at 390x844 renders the editor and live stats.
- `pnpm dev` reaches Metro at `http://localhost:8081`; T1 still needs the phone to confirm LAN loading and typing.
- Expo Doctor reports 21/21 checks passed. It warns that Node 23.8 is outside the doctor CLI's supported engines; CI pins Node 22, and the project checks pass locally.
- The web editor's default focus ring is removed with a web-only `outlineStyle` cast. React Native Web supports the property; React Native's `TextStyle` does not type it. No DOM stylesheet or custom HTML shell is needed.
- CI passes remotely. Actions were updated to `checkout@v7`, `setup-node@v7`, and `pnpm/action-setup@v6` because the v4 runtimes are deprecated on GitHub runners.
