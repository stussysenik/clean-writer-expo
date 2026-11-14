# 0001 — Universal Expo app in a new monorepo

- Status: accepted
- Date: 2026-10-20
- Owner: stussysenik

## Context

`clean-writer` is a Vite/React PWA with a DOM-based editor. The port must run on Android and web, with iOS web-only until an Apple Developer account exists. The development loop is constrained to Expo Go on a ThinkPad T480s. Several earlier ports exist, but none targets Expo or Flutter.

## Decision

Create the new repository `clean-writer-expo` with:

- one universal Expo Router app in `apps/app`;
- one pure TypeScript package in `packages/core`;
- Expo SDK 57, pinned to the installed Expo Go;
- pnpm workspaces, Turbo, and Biome;
- one app targeting Android and web; iOS native is deferred, not designed around.

The editor is the only planned platform-specific module. The web target may use the DOM; native uses React Native or a WebView. The decision is T3.

## Consequences

- One component tree, one version, three build outputs.
- Expo Go limits native dependencies to the SDK bundle. Anything else needs a development build and an ADR.
- SDK upgrades are gated on the Expo Go version on the phone, not on npm's latest.
- iOS release is blocked by the Apple account; the web export is the interim iOS path.
- A native editor may not reproduce every DOM behavior. T3 must measure before T4 builds on it.
- pnpm + Turbo adds workspace configuration, but matches the working `mymind-clone-web-expo` setup and keeps future apps/plugins cheap to add.

## Alternatives considered

- **Flutter:** cannot run in Expo Go; local Android SDK/Gradle; no iOS build on Linux.
- **Bare React Native:** cannot run in Expo Go; loses the Expo SDK runtime.
- **Permanent Vite web + Expo mobile split:** duplicate shell and UI; drift.
- **SDK 58:** unverified against the installed Expo Go.
- **Promote `clean-writer` into a monorepo:** rejected by the owner; the source web app stays untouched.

## Status update — 2026-11-14

The SDK pin moved from 57 to 58. The phone’s Expo Go is SDK 58 only and iOS cannot install older Expo Go, so the SDK 57 project no longer opened on the device used for T1. The upgrade used `expo install expo@latest` + `expo install --fix` (see JOURNAL 2026-11-14); the “Alternatives considered: SDK 58” line above records why the pin was 57 when this ADR was accepted.
