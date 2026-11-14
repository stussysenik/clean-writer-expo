/**
 * The no-delete rule.
 *
 * Clean Writer's central mechanism is that text never leaves the page by
 * accident: Backspace and Delete are refused, and typing over a selection
 * inserts *before* it instead of replacing it. The only way words go is the
 * explicit Strike → Clean pass. The web app enforces this in the textarea
 * key handler and again in its input fallback; this module is the single,
 * testable rule both native and web input paths resolve through.
 */

export type EditSelection = { start: number; end: number };

export type EditResolution =
  | {
      accepted: true;
      /** The text the document should hold after the edit. */
      text: string;
      /** Where the caret belongs after the edit, when it must be forced. */
      caret?: number;
    }
  | {
      accepted: false;
      reason: "deletion";
      /** Caret to restore so the refused key does not move the user. */
      caret: number;
    };

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Resolve a native text change against the document.
 *
 * `previous` is the document before the keystroke, `next` is what the text
 * input proposes, and `selection` is the selection the keystroke started from.
 */
export function resolveEdit(
  previous: string,
  next: string,
  selection: EditSelection,
): EditResolution {
  const start = clamp(selection.start, 0, previous.length);
  const end = clamp(selection.end, 0, previous.length);
  const hasSelection = end > start;

  if (next === previous) {
    return { accepted: true, text: previous };
  }

  if (hasSelection) {
    const head = previous.slice(0, start);
    const tail = previous.slice(end);
    const selected = previous.slice(start, end);
    const remainder = previous.slice(start);

    // The native input inserted text and left the selected words untouched.
    if (next.startsWith(head) && next.includes(remainder)) {
      return { accepted: true, text: next };
    }

    // Typing over a selection drops it natively (head + inserted + tail). Put
    // the typed text *before* the selection instead, keeping every word.
    if (next.startsWith(head) && next.endsWith(tail)) {
      const inserted = next.slice(head.length, next.length - tail.length);
      const looksLikeDeletion = inserted.length === 0 || selected.startsWith(inserted);

      if (!looksLikeDeletion) {
        return {
          accepted: true,
          text: head + inserted + previous.slice(start),
          caret: start + inserted.length,
        };
      }
    }

    // The selection itself was being removed (Backspace, Delete, cut) or the
    // range was rewritten in a way we cannot account for. Refuse.
    return { accepted: false, reason: "deletion", caret: end };
  }

  // Anything that shortens the document is a deletion. Refuse it.
  if (next.length < previous.length) {
    return { accepted: false, reason: "deletion", caret: end };
  }

  // Insertions and same-length substitutions (IME; autocorrect is off) pass.
  return { accepted: true, text: next, caret: next.length };
}
