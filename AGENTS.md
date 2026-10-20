# Rules

Global rules apply. These are repo-specific.

- The runtime is **Expo Go, SDK 57**. Read the versioned docs at https://docs.expo.dev/versions/v57.0.0/ before adding an Expo API.
- Start each testable slice with a failing test in `packages/core`; then implement; then run `pnpm check`.
- Keep `packages/core` pure TypeScript. It may not import React, React Native, Expo, or DOM APIs.
- Do not add a native module or config plugin without an ADR and an Expo Go compatibility check. Expo Go only contains the libraries bundled with the SDK.
- Port behavior from `stussysenik/clean-writer`; do not copy its DOM editor into core. The editor is a platform-specific module.
- One vertical slice at a time. Update `TASKS.md` and `PROGRESS.md`; record decisions and rejected paths in `JOURNAL.md`.
- Keep the app runnable. `pnpm dev` must boot after every change.
- Verify before claiming done: `pnpm check` and `pnpm build`.
- No secrets in the repo. Use `EXPO_PUBLIC_*` only for values that are safe in a client bundle.
