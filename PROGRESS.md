# Progress

Where: the writing surface and its design system are ported; the phone check is next.

Done:

- Private repo `clean-writer-expo`.
- pnpm/Turbo/Biome workspace.
- Expo Router app with the paper editor.
- Pure core package with themes, tokens, stats, syntax analysis, focus ranges, strikethrough, markdown, and the document model.
- 51 Vitest tests across seven files, including the no-`Intl.Segmenter` fallback and the no-delete rule.
- Theme parity: Syntax and Paper with the web app's exact accents; Paper's inks generated with the ported OKLCH contrast pass.
- Editor: highlighted page, transparent input overlay, selection, caret color, focus dimming, typewriter scroll.
- No-delete editing: Backspace/Delete refused; typing over a selection inserts before it; `setNativeProps` restores the native field after a refused key.
- Chrome: theme swatches, type stepper, syntax sheet, command palette, settings sheet, bookmark rail, bottom toolbar, word-count receipt.
- Working surfaces: Write, Journal (dated entries, previous/next day), Novel (projects, chapter spine), documents drawer, markdown preview, plain mode, export.
- Persistence: one versioned AsyncStorage cache, 400 ms debounce, flush on background.
- Fonts: bundled Space Mono (chrome) and Courier Prime (default page); system faces for the other three categories.
- `pnpm check` passes: Biome 54 files (two non-failing warnings), 2 typecheck tasks, 51 Vitest tests.
- `pnpm build` exports the web target: 1.3 MB JS, 3 files.
- `pnpm dev` reaches Metro at `http://localhost:8083` on this machine (8081 is occupied by another project); the entry bundle compiles, 200, no resolver errors.

Next: T1 — boot in Expo Go on the phone and confirm typing, caret alignment, and keyboard behavior.

Unverified:

- The transparent-input overlay on a physical Android and iOS device. Alignment is exact in the web export; the phone check is still required.
- Typewriter scroll against a real keyboard viewport.
- IME composition with the no-delete gate: a CJK keyboard that rewrites a composing syllable may be refused as a deletion. Verify on device before claiming CJK input works.
- iOS release waits on the Apple Developer account.

Blocked:

- `/data-storage` is not mounted; the checkout is at `/Users/senik/Desktop/clean-writer-expo`.
