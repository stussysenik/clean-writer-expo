# 0002 — Native editor: measured backdrop + transparent input

- Status: accepted; device check pending (T1)
- Date: 2026-11-13
- Owner: stussysenik

## Context

The editor is the product. The web app renders a `<textarea>` over a highlighted
backdrop. React Native's `TextInput` cannot render styled runs, so the port must
choose how a colored page and a real caret coexist on a phone.

Options:

1. `react-native-webview` with the existing DOM editor.
2. A custom surface that draws glyphs and owns the caret.
3. A measured `Text` backdrop with a transparent `TextInput` laid exactly on top.

## Decision

Option 3. The page is a `Text` tree of styled spans, measured with
`onTextLayout`. A multiline `TextInput` with `color: transparent`, zero padding,
the same font family, size, leading and tracking covers it. Selection color and
cursor color come from the theme.

Offsets come from `packages/core` (`tokenize`, `focusRangeAt`, `lineOffsets`,
`lineIndexForOffset`), so highlight spans, focus dimming, selection counts, and
typewriter scrolling all agree on character positions.

## Consequences

- No WebView weight, no bridge, no second rendering engine. The page keeps the
  same React tree, theme, and selection model as the rest of the app.
- Alignment depends on the backdrop and input sharing one style object. A change
  to font, leading, tracking, or padding must change both. This is documented in
  `Editor.tsx`.
- Heading sizes are applied only in preview. Changing type size inside the
  editable page would break caret alignment.
- `onTextLayout` line text can omit the trailing newline; `lineOffsets` walks
  the rendered lines against the source and falls back to rendered lengths.
- Typewriter scrolling uses the measured line boxes, not a hidden mirror div.
- Long documents render every span on each content change. The classifier is
  linear and the app targets writing-length drafts; a 10k-word phone benchmark
  remains open (T1/T4 follow-up).

## Alternatives rejected

- **WebView**: keeps the DOM editor but ships a browser surface, loses shared
  selection/state, and makes offline and theming heavier. The port would become
  a wrapper around the old app.
- **Custom surface**: full control of caret and glyphs, but reimplements IME,
  selection handles, and accessibility. Too much risk for the first native
  release.
- **Plain `TextInput` with no overlay**: simplest, but word-class highlighting
  is the app's identity; preview-only color would not be a port.
