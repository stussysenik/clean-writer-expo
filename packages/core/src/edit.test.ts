import { describe, expect, it } from "vitest";
import { resolveEdit } from "./edit";

describe("resolveEdit — the no-delete rule", () => {
  it("refuses backspace", () => {
    const result = resolveEdit("hello", "hell", { start: 5, end: 5 });
    expect(result).toEqual({ accepted: false, reason: "deletion", caret: 5 });
  });

  it("refuses deleting a selection", () => {
    const result = resolveEdit("hello world", "hello", { start: 5, end: 11 });
    expect(result).toEqual({ accepted: false, reason: "deletion", caret: 11 });
  });

  it("refuses backspace inside a selected word", () => {
    const result = resolveEdit("hello world", "hello worl", { start: 6, end: 11 });
    expect(result.accepted).toBe(false);
  });

  it("refuses a selection replacement that would drop words", () => {
    const result = resolveEdit("hello world", "hello ", { start: 6, end: 11 });
    expect(result).toEqual({ accepted: false, reason: "deletion", caret: 11 });
  });

  it("accepts ordinary typing at the caret", () => {
    expect(resolveEdit("helo", "hello", { start: 3, end: 3 })).toEqual({
      accepted: true,
      text: "hello",
      caret: 5,
    });
  });

  it("keeps the selection when text is inserted before it", () => {
    const result = resolveEdit("keep this", "keep Xthis", { start: 5, end: 9 });
    expect(result).toEqual({ accepted: true, text: "keep Xthis" });
  });

  it("keeps a selected word when a letter is typed over it", () => {
    const previous = "The rose is red";
    const selected = "rose";
    const start = previous.indexOf(selected);
    const end = start + selected.length;
    const native = `${previous.slice(0, start)}R${previous.slice(end)}`;

    expect(resolveEdit(previous, native, { start, end })).toEqual({
      accepted: true,
      text: "The Rrose is red",
      caret: start + 1,
    });
  });

  it("ignores a no-op change", () => {
    expect(resolveEdit("same", "same", { start: 2, end: 2 })).toEqual({
      accepted: true,
      text: "same",
    });
  });

  it("clamps a stale selection to the document", () => {
    const result = resolveEdit("short", "shorter", { start: 99, end: 99 });
    expect(result).toEqual({ accepted: true, text: "shorter", caret: 7 });
  });
});
