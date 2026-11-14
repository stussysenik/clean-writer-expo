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

## 2026-11-13 — Design-system port and native editor

The bootstrap screen (serif `TextInput`, invented paper tokens) was not the web
app's design. This entry records the port that replaced it.

- Palette is now the source's two active themes, verbatim: Syntax (default) and
  Paper. Paper's inks come from the source's OKLCH generator, including the
  contrast pass, so no hand-tuned colors were invented. `sync` reads as
  `#140A1A`, `pronoun` as `#FF00FF`, the Paper accents stay ≥ 3.2:1 on white.
- The design tokens moved into `packages/core` (golden-ratio spacing, type
  scale, alpha ramp, emphasis ladder, 44 pt touch target, rail geometry).
- Chrome always speaks Space Mono and the page defaults to Courier Prime, both
  bundled from Google Fonts. The web app's other twelve webfonts became three
  honest system faces (sans, serif, handwriting) instead of false names.
- Word-class analysis is a deterministic lexicon + suffix classifier, not
  `compromise`. Reason: no Web Worker on native, and the tagger must not sit in
  the input path. The surface is unchanged — same twelve categories, unique
  lowercase tokens, O(1) sets, noun fallback — and it is tested. Rejected:
  shipping compromise into the editor bundle; degrading to "no highlighting".
- Editor: measured `Text` backdrop + transparent `TextInput` (ADR 0002).
  Rejected WebView and a custom caret surface. Alignment depends on one shared
  style object; heading sizes are preview-only for exactly this reason.
- Typewriter scrolling keeps the source's 38.2% sweet spot, driven by measured
  line boxes (`onTextLayout`) and `lineOffsets` in core, not a mirror DOM node.
- Chrome becomes mobile-native without changing the language: a real header row
  so no word sits under an icon, sheets instead of harmonica panels, same
  bookmark rail with 44 pt hit areas, same bottom strip hidden while the
  keyboard is up, same receipt and dashed tally.
- Storage is one versioned AsyncStorage key. State is written atomically with
  content, debounced 400 ms, and flushed on background. Rejected: SQLite for
  this slice (no query needs yet), per-key localStorage emulation.
- Markdown preview uses a small tested parser in core instead of a renderer
  dependency, so heading/list/quote/todo grammar matches the editor's structure
  detection and stays under our control.
- Selection counts, per-theme rhyme palettes, song mode, code mode, custom
  color editing, calendar/weekly/archive journal views, and Supabase sync are
  explicitly left in the backlog; they are not silently dropped.
- Verification: 42 core tests, strict typecheck for both packages, Biome clean
  except a `noArrayIndexKey` warning, web export 1.3 MB. Not verified: Expo Go
  on a physical phone, caret alignment under a real keyboard, and typewriter
  scroll on device.

## 2026-11-13 — Superseded: the no-delete rule was missing

The entry above claimed the writing behavior was ported. It was not: it ported
Strike and Clean but missed the mechanism those tools exist for.

The web app's `handleKeyDown` begins with "1. Strictly Disable Deletion":
Backspace/Delete are prevented, and typing with a selection collapses to the
selection start and inserts — it never replaces. Its `handleInput` fallback
repeats the rule by refusing any shorter value.

This entry supersedes the claim, not the history. The rule now lives in
`packages/core/src/edit.ts` as `resolveEdit(previous, next, selection)`:

- shorter text with no selection → refused, caret restored
- Backspace/Delete/cut on a selection → refused
- typing over a selection → the typed text is inserted *before* it, every
  selected word survives
- native insertion above a selection → accepted untouched
- same-length substitutions still pass (IME, punctuation input)

The editor resolves every `onChangeText` through it. A refused change leaves
React's `value` prop identical, so React will not rewrite the native field;
`setNativeProps({ text, selection })` is what makes the refusal visible and
keeps the caret from jumping. The first refusal in a 1.2 s window raises the
toast “Deletion is off — strike it, then clean”, so the rule reads as intent
rather than a stuck keyboard. Settings now states it as a fixed rule.

Nine tests cover the rule. Open risk recorded in PROGRESS: IME composition that
rewrites a syllable can present as a deletion; verify with a CJK keyboard on
device.

## 2026-11-13 — SDK 58 crept in through bun and broke iOS asset transform

`apps/app/package.json` had been edited to `expo: ^58.0.0` and a `bun install`
in `apps/app` (untracked `bun.lock`) replaced pnpm's install with a real,
nested `node_modules` — Expo 58 (`@expo/metro-config@58.0.22`). That config
hardcodes `assetRegistryPath: 'react-native/asset-registry'`, a subpath the
project's react-native 0.86.3 does not export, so every asset (the reported
failure: `expo-router/assets/logotype.png` on iOS) could not transform.

Decision: the repo is a pnpm workspace pinned to Expo Go SDK 57; the SDK 58
bump was never recorded anywhere and contradicted AGENTS.md. Pinned `expo`
back to `~57.0.30` (lockfile already resolved it), deleted the bun-installed
`node_modules`, reinstalled with pnpm. SDK 57's metro config points at
`@react-native/assets-registry/registry`, which resolves. `bun.lock` was left
in place, untracked — delete it if bun is not wanted in this repo.
Verification: `pnpm check` (2 pre-existing Biome warnings) and `pnpm build`
(web export, 26 assets transformed) pass.

## 2026-11-13 — Verification pass: SDK 57 aligned, devices still a decision

`expo install --check` found five SDK 57 packages behind the versions the SDK
expects; `expo install --fix` moved expo 57.0.33, expo-router 57.0.31,
@expo/metro-runtime 57.0.18, expo-constants 57.0.24, expo-linking 57.0.14.
expo-doctor then reported 21/21. iOS Metro bundle compiles
(`expo export --platform ios`, entry .hbc, assets transformed); web export and
`pnpm check` pass (2 pre-existing Biome warnings in app code).

Open, needs the owner: `.expo/dev/logs/start.log` shows the on-device client
is Expo Go SDK 58 ("Project is incompatible with this version of Expo Go").
iOS cannot install an older Expo Go, so the physical phone cannot run this
SDK 57 project without either upgrading the project to SDK 58 (contradicts
AGENTS.md, which pins SDK 57) or a development build; the simulator can. And
the full smoke gate could not boot Expo Go — the Data volume is 98% full
(5.4 GB free, ENOSPC during install). A stale pre-fix dev server on 8083
(bun/SDK 58 config, 404s the entry bundle) is still running and was left
alone. Verification is bundle-level, not runtime: nothing has been seen
booting on a device yet.

## 2026-11-14 — SDK 58 upgrade (owner's call) after the Expo Go mismatch

Verification showed the on-device client is Expo Go SDK 58 and iOS cannot
install older Expo Go, so the SDK 57 project could not open on the phone
(that is also how `.expo/dev/logs/start.log` recorded the earlier failure).
The owner chose upgrading over the simulator path. Upgrade used
`expo install expo@latest` (SDK 58.0.25, not a hypothetical SDK 59 — none
exists), then `expo install --fix`, which moved every expo-* package to the
SDK 58 pins (expo-router 58.0.31, react-native 0.88.1, react 19.3.0,
babel-preset-expo 58.0.25, @types/react(-dom) ~19.3.0) and aligned
react-native-worklets 0.13.0 / reanimated 4.7.1. `expo-doctor` passes 20/20.
Two peer gaps were closed by hand: `@expo/dom-webview ~58.0.2` added (required
by @expo/log-box 58) and `@react-native/metro-config` bumped to 0.88.1.

Two resolver problems were found and fixed:
- TypeScript's class-component JSX check (`TS2786`) failed for
  react-native-svg because under pnpm's isolated layout the library's d.ts
  cannot resolve `react` types — nothing named `@types/react` exists in its
  resolution path. A root `.npmrc` with `public-hoist-pattern[]=@types/react`
  hoists the one types copy so the third-party declaration files see it.
  (An earlier `paths` mapping in apps/app/tsconfig.json "fixed" tsc the same
  way but Metro follows tsconfig paths too, and tried to bundle
  `@types/react` as `react` — reverted before the export was re-run.)
- RN 0.88 renamed the event types (`TextInputSelectionChangeEventData` →
  `TextInputSelectionChangeEvent`; `TextLayoutEventData` → `TextLayoutEvent`)
  and made components function-typed; refs now use `TextInputInstance` and
  `ScrollViewInstance` (both carry `setNativeProps`/`scrollTo` via
  ReactNativeElement/ScrollViewImperativeMethods).

Vanilla `babel.config.js` and `metro.config.js` were deleted (SDK 58
defaults). `app.json` gained the expo-font/expo-sharing/expo-status-bar
config plugins via `expo install --fix`. AGENTS.md, README.md, TASKS.md and
the ADR 0001 status note now say SDK 58; the ADR body is untouched
(append-only). Verified: `pnpm check` (2 pre-existing Biome warnings),
`pnpm build` (web export), `expo export --platform ios --clear`, Metro
xform of all assets, and the `agent-cli` smoke gate — bundle built, Expo Go
58.0.7 opened exp://127.0.0.1:8084/, runtime answered, no errors in the
window, screenshot shows the app. Not verified: the physical phone, and no
UI change was visually reviewed. The pre-existing dev server on port 8083
(started before the fix) still answers with its stale config and was left
running.

## 2026-11-14 — Cleanup after the SDK 58 upgrade: the bun divergence is gone

Owner: "fix it the right way." Removed the two remaining artifacts of the bun
install that caused the original incident: `apps/app/bun.lock` (untracked,
pinned bun's hand-resolved expo 58.0.0 tree, twice divergent from the
pnpm-managed one) and the root `dev:app` script (`cd apps/app && bunx expo
start`), which contradicted AGENTS.md's pnpm-only rule and duplicated `pnpm
dev`. Killed PID 27548, the pre-fix `expo start --web --port 8083` started
Fri Nov 13 20:18 — it was answering `packager-status:running` while 404ing
the entry bundle; nothing should keep serving that config. The repo now has
one install path (pnpm), one lockfile, one dev command. Verified afterwards:
`pnpm check` (2 pre-existing Biome warnings), web build, `expo-doctor` 20/20,
and the smoke gate passed again (bundle built, app opened, runtime 144ms,
error window clean). The iPhone has not been reconnected; port 8083 is free
for a fresh `pnpm dev` + LAN reload.

## 2026-11-14 — Global rules consolidated: two bases, owner-gated

The machine had a hand-copied, extended `~/.config/opencode/rules/opencode-setup.md`
loaded via opencode's `instructions`, a dangling `~/.claude/CLAUDE.md` symlink to
the long-gone `Desktop/claude-config/`, and no `~/AGENTS.md` (repo file only).
The owner chose a two-base model over a single shared file:

- `stussysenik/CLAUDE.md` (private, new) — the Claude Code base. Seeded from
  `~/CLAUDE.md` (18,595 bytes, content unchanged) plus a Governance clause.
  README, CHANGELOG v1.0.0; `~/.claude/CLAUDE.md` now symlinks to the clone at
  `~/Desktop/claude-md/CLAUDE.md`; the loose `~/CLAUDE.md` is retired.
- `stussysenik/opencode-setup` — the OpenCode base. The disk-only skill ladder
  (routing table, blast-radius rung gate, canonical picks, delivery gate,
  banned prose) was merged into its `AGENTS.md` and pushed; README added;
  opencode's `instructions` now points at `~/Desktop/opencode-setup/AGENTS.md`;
  the hand-made copy is deleted. `codex-claude-config` was evaluated and
  rejected as the base — it is a sanitized template repo, not working rules.
- Project `AGENTS.md` files stay repo-only deltas; eight Desktop repos gained
  the same governance header (repo wins on conflict, owner-gated edits).
  `sentence-selection-expo/AGENTS.md`, a byte-copy of the OpenCode base, was
  reduced to a two-line stub.
- `valoric` is cloned at `~/Desktop/valoric`; haxe-layout-algorithm and
  music-playground-scala-js inherit against it (their `CLAUDE.md`/`AGENTS.md`
  references resolve now). `valoric.env.local` was not opened.

Editing rule going forward (all projects and both bases): propose, quote the
diff, wait for yes, then edit. The bases are git-owned; an uncommitted change
is stale, not saved.

## 2026-11-14 — Consolidation is committed as experimental; docs-first rung added

The bases and skills sync are on GitHub, tagged `v1.1.0-exp` on both
`stussysenik/opencode-setup` and `stussysenik/CLAUDE.md`:
- opencode-setup: `scripts/sync-skills.sh` (vendor clones/links into
  `~/.agents/skills`, `--claude` mirrors into `~/.claude/skills`; 12
  Claude-owned skills kept untouched), `devices/seniks-MacBook-Air.md`
  (verified facts incl. node 26 / npm-global pnpm, no corepack), `devices/pop-os.md`
  (skeleton, unverified), docs-first row in the skill routing table
  (`source-driven-development`, `research`), README marks the whole thing
  experimental.
- claude-md: skill gate under its Workflow (rung line per implementation
  reply, ladder inline), CHANGELOG v1.1.0 (experimental).
Known gaps, deliberately parked: `~/.config/opencode/opencode.json` still holds
a plaintext Modal API key (flagged, not rotated); the machine's Node is 26
while CI pins 22; pop-os device doc is a TODO list until the next session
there.
