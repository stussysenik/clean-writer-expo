# Architecture

## One app, three outputs

```text
apps/app (Expo Router)
  ├── Android  -> Expo Go during development, EAS Build for release
  ├── Web      -> expo export -> static host
  └── iOS      -> blocked by the Apple account; web is the interim target

packages/core
  └── pure TypeScript: themes, tokens, stats, syntax, focus, markdown, model
```

One repo, one component tree, one version. The outputs differ by platform
adapter, not by product.

## Boundaries

- `packages/core` has no React, React Native, Expo, or DOM imports. It is the
  testable center.
- `apps/app` owns routing, platform APIs, storage adapters, and rendering.
- The editor is the platform split: a measured `Text` backdrop plus a
  transparent `TextInput` (ADR 0002). Everything around it is shared.
- Native-only packages must be in Expo Go, or the decision needs an ADR and a
  development build.

## Data flow

```text
TextInput (content)
  -> tokenize(content)             [core]
  -> focusRangeAt(content, caret)  [core]
  -> struckRanges(content)         [core]
  -> styled spans -> measured Text backdrop
  -> summarize(content)            [core]  -> toolbar count + receipt

WriterProvider
  -> documents / journal / scratch / settings
  -> 400 ms debounce -> AsyncStorage (versioned key)
  -> flush on AppState background
```

Mode routing mirrors the web app: Write and Novel share one buffer, Journal owns
dated entries keyed by the writer's local day. Opening a document or a journal
date swaps the buffer; the provider writes the outgoing text into its owner in
the same state transition.

## Chrome map

| Web app | Expo port |
| --- | --- |
| Floating top bar over the page | Static header row (no text under icons) |
| Left bookmark ribbon | Same rail, 44 pt hit areas |
| Draggable harmonica panels | Bottom sheets with one grabber and one close |
| `⌘K` command palette | Same palette, searchable, opened from the header/toolbar |
| Bottom action strip | Same strip, hidden while the keyboard is up |
| Word-count receipt | Receipt sheet with the same dashed tally |
| Theme customizer | Settings sheet: theme, page face, type, leading, tracking |

## Feedback loop

```text
failing core test -> smallest implementation -> pnpm test
  -> pnpm check -> pnpm build -> Expo Go on the phone
  -> record the result in PROGRESS.md; record the decision in JOURNAL.md
```

## Deployment

- Web: `pnpm build`, then serve `apps/app/dist` from a static host.
- Android: EAS Build profile `preview` for an internal APK; `production` for a
  store build.
- iOS: no native release until the Apple Developer account exists.
