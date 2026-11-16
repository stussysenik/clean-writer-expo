# Rules

Repo rules outrank the global bases on conflict (`~/Desktop/opencode-setup/AGENTS.md` for OpenCode, `~/Desktop/claude-md/CLAUDE.md` for Claude Code). This file keeps only what this repo changes and is a design decision — propose, quote the diff, wait for yes, then edit.

- The runtime is **Expo Go, SDK 58**. Expo work goes through `expo-overview` first; before adding an Expo API, read the versioned docs at https://docs.expo.dev/versions/v58.0.0/.
- Install Expo packages with `npx expo install --fix`, never by hand-bumping — the SDK pins are the alignment.
- **pnpm only.** The workspace, lockfile, and scripts are all pnpm; bun never re-enters (see JOURNAL 2026-11-14). The phone's Expo Go is SDK 58 — upgrading the pin is an SDK task, not a dependency edit.
- Start each testable slice with a failing test in `packages/core`; then implement; then run `pnpm check`.
- `packages/core` stays pure TypeScript: no React, React Native, Expo, or DOM imports.
- No native module or config plugin without an ADR and an Expo Go compatibility check; Expo Go only ships SDK libraries.
- Port behavior from `stussysenik/clean-writer`; never copy its DOM editor into core. The editor is a platform-specific module.
- One vertical slice at a time. `TASKS.md` tracks order and acceptance, `PROGRESS.md` the current state, `JOURNAL.md` decisions and rejected paths; ADRs in `docs/adr/` are append-only.
- Keep the app runnable: `pnpm dev` must boot after every change.
- Verify before claiming done: `pnpm check` and `pnpm build`; for anything runtime-relevant also a Metro bundle or simulator boot (`npx expo export --platform ios --clear`, or the agent-cli smoke gate).
- Do not remove the root `.npmrc` (`public-hoist-pattern[]=@types/react`) or add `paths` to `apps/app/tsconfig.json`: pnpm's isolated layout leaves third-party declaration files (e.g. react-native-svg) without React types otherwise, which revives TS2786. Metro follows tsconfig paths and would try to bundle `@types/react` as `react`. See JOURNAL 2026-11-14.
- No secrets in the repo. `EXPO_PUBLIC_*` only for values safe in a client bundle.

## Decision protocol (owner's mode)

- Multi-part asks are a queue, never a batch. Enumerate the full queue once up front, then ask one decision at a time, in order.
- Each decision is a short numbered list of concrete options with my pick marked inline; no multiple-choice forms; each closed by your yes/no.
- Nothing for a decision gets built before its yes. A no shrinks scope; approval never carries to the next decision.
- When you ask to overwrite an AGENTS.md, I propose the full change as a quoted diff and wait for the yes — I never edit first.
