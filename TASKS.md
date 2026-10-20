# Tasks

Ordered. One task in progress. A task is done only when its acceptance line is true and `PROGRESS.md` is updated.

First deliverable: a bootable Expo Go editor with live stats from `packages/core`.

## T0 — Bootstrap (done)

Repo, Expo Router app, pure core package, CI, and the first editor screen exist.

## T1 — Boot in Expo Go (S)

Goal: verify the real runtime, not only the web export.

Acceptance:

- `pnpm install && pnpm dev` starts Metro without errors.
- Expo Go (SDK 57) opens the app over LAN.
- Typing updates words, characters, and lines.
- `pnpm check` passes.

## T2 — Persist the draft (M)

Goal: a draft survives an app restart.

Acceptance:

- `DraftRepository` is defined in `packages/core` with an in-memory test double.
- The app adapter uses an Expo Go-compatible store; SQLite is preferred.
- A relaunch restores the last draft.
- Core tests cover the repository contract; `pnpm check` passes.

## T3 — Decide the native editor (M)

Goal: choose the native surface before building highlighting on it.

Acceptance:

- A short ADR compares `TextInput`, `react-native-webview`, and a custom surface.
- The comparison covers caret, selection, IME, typewriter lock, highlighting, accessibility, and bundle cost.
- A throwaway prototype exercises the two leading options on the target phone.
- One option is accepted; the rejected options are recorded.

## T4 — Word-class highlighting (M)

Goal: nouns, verbs, and adjectives get the paper theme's accent colors.

Acceptance:

- Tokenization lives in `packages/core` and is unit-tested.
- The native editor renders styled runs without a Web Worker.
- A 10k-word draft remains usable on the target phone.
- Web and native share the tokenizer.

## T5 — Web/PWA parity (M)

Goal: the web target is installable and works offline, or the gap is explicitly accepted.

Acceptance:

- `pnpm build` produces a deployable static export.
- Manifest, icons, and offline behavior are tested on a phone browser.
- Deployment host and cache headers are recorded in the journal.
- The decision to keep or drop PWA support is written down.

## T6 — Android preview build (M)

Goal: an installable APK that does not depend on Expo Go.

Acceptance:

- `eas build --profile preview --platform android` produces an APK.
- The APK installs and opens on the target phone.
- The build profile and signing ownership are recorded.

## T7 — iOS release (L, blocked)

Blocked by the Apple Developer Program. Until then, iOS users get the web/PWA target. Do not start this task without the account and an explicit decision to spend on it.

## Backlog

Themes, focus modes, markdown preview, song mode, export, and sync are intentionally out of scope until T1–T6 establish the editor and release path.
