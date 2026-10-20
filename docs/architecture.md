# Architecture

## One app, three outputs

```text
apps/app (Expo Router)
  ├── Android  -> Expo Go during development, EAS Build for release
  ├── Web      -> expo export -> static host
  └── iOS      -> blocked by the Apple account; web is the interim target

packages/core
  └── pure TypeScript: stats, theme tokens, document model, future domain rules
```

One repo, one component tree, one version. The outputs differ by platform adapter, not by product.

## Boundaries

- `packages/core` has no React, React Native, Expo, or DOM imports. It is the testable center.
- `apps/app` owns routing, platform APIs, storage adapters, and rendering.
- The editor is the expected platform split. Web can use a DOM surface; native uses React Native or a WebView. Everything around the editor stays shared.
- Native-only packages must be in Expo Go, or the decision needs an ADR and a development build.

## First-slice data flow

```text
TextInput
  -> draft state
  -> summarize(draft)          [core]
  -> footer: words / chars / lines

T2 adds:
draft state <-> DraftRepository <-> expo-sqlite
```

## Feedback loop

```text
failing core test -> smallest implementation -> pnpm test
  -> pnpm check -> pnpm build -> Expo Go on the phone
  -> record the result in PROGRESS.md; record the decision in JOURNAL.md
```

## Deployment

- Web: `pnpm build`, then serve `apps/app/dist` from a static host.
- Android: EAS Build profile `preview` for an internal APK; `production` for a store build.
- iOS: no native release until the Apple Developer account exists. The web target is the fallback.

## Open decision

T3 chooses the native editor surface. Do not build highlighting or typewriter behavior on an unverified assumption about caret and selection support.
