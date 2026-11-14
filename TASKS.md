# Tasks

Ordered. One task in progress. A task is done only when its acceptance line is true and `PROGRESS.md` is updated.

First deliverable: a bootable Expo Go editor with live stats from `packages/core`.

## T0 — Bootstrap (done)

Repo, Expo Router app, pure core package, CI, and the first editor screen exist.

## T1 — Boot in Expo Go (in progress)

Goal: verify the real runtime, not only the web export.

Acceptance:

- `pnpm install && pnpm dev` starts Metro without errors. (Metro starts; the simulator gate boots the app.)
- Expo Go (SDK 58) opens the app over LAN. (Simulator passed 2026-11-14: `agent-cli` smoke — bundle built, app opened, runtime answered, screenshot rendered. Physical phone still to do.)
- Typing updates words, characters, and lines.
- `pnpm check` passes. (Yes.)

Remaining: the phone steps on the physical phone. The web export, the Metro bundle, and the iOS simulator boot all pass.

## T2 — Persist the draft (done)

- `WriterCache` is versioned in `apps/app/src/state/WriterProvider.tsx`.
- Documents, journal entries, scratch, mode, and settings survive a relaunch through AsyncStorage.
- The debounce flushes when the app leaves the foreground.

## T3 — Decide the native editor (done)

Decision: measured `Text` backdrop plus a transparent `TextInput` overlay.

- ADR: [docs/adr/0002-native-editor-surface.md](./docs/adr/0002-native-editor-surface.md).
- Rejected: `react-native-webview` and a custom surface.
- Device prototype check remains part of T1.

## T4 — Word-class highlighting (done)

- Tokenizer and classifier live in `packages/core/src/syntax.ts` and are unit-tested.
- Twelve categories, exact Syntax theme inks, derived Paper inks.
- No Web Worker; tokenizing runs synchronously on the debounced input path.
- Web and native share the tokenizer.

## T4b — The no-delete rule (done)

- `resolveEdit` in `packages/core` refuses Backspace/Delete and turns typing over a selection into an insertion before it.
- Nine tests cover refused backspace, refused selection deletion, preserved selections, and ordinary typing.
- The editor restores the native text with `setNativeProps` because a refused change leaves React's `value` prop unchanged.
- The first refused key shows the reason once: “Deletion is off — strike it, then clean.”
- Remaining risk: IME composition that rewrites a syllable can look like a deletion; verify with a CJK keyboard on device.

## T5 — Web/PWA parity (partial)

- `pnpm build` produces a deployable static export. (Yes: 1.3 MB JS, 3 files.)
- Manifest, icons, and offline behavior in a phone browser. (Not done; Expo web is not a PWA out of the box.)
- Deployment host and cache headers. (Not chosen.)
- Decision to keep or drop PWA support. (Open.)

## T6 — Android preview build (pending)

- `eas build --profile preview --platform android` produces an APK.
- The APK installs and opens on the target phone.
- The build profile and signing ownership are recorded.

## T7 — iOS release (blocked)

Blocked by the Apple Developer Program. Until then, iOS users get the web target.

## Backlog — source parity still open

- Custom theme editing (color pickers, saved themes, theme history).
- Song mode: rhyme groups, syllable annotations, per-theme rhyme palettes.
- Code mode with Shiki highlighting.
- Journal calendar, weekly overview, archive deck.
- Supabase sync, feedback inbox, cross-device settings.
- Image paste, emoji shortcode/UTF-8 display modes, dev layout controls.
- Character counts per paragraph and selection counts on the receipt.
