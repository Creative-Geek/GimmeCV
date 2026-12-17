import test from "node:test";
import assert from "node:assert/strict";
import { legacy, make, revise, join, split, merge } from "./model.js";

test("legacy reads both formats and never writes or deletes them", () => {
  const keys = {
    cv_slots: JSON.stringify({
      active: "a",
      slots: {
        a: { content: "A", name: "One" },
        b: { content: "B", name: "Two" },
      },
    }),
    cv_data: JSON.stringify({ content: "C" }),
  };
  const result = legacy({ getItem: (k) => keys[k] });
  assert.deepEqual(
    result.rows.map((r) => r.content),
    ["A", "B", "C"],
  );
  assert.equal(result.active, "legacy:a");
});
test("edited draft keeps previous content, settings and checkpoint name", () => {
  const old = make("A", "first", { theme: "classic" });
  const updated = revise(
    old,
    { content: "second", options: { theme: "modern" } },
    "original",
    true,
  );
  assert.equal(old.content, "first");
  assert.equal(updated.history[0].content, "first");
  assert.equal(updated.history[0].options.theme, "classic");
  assert.equal(updated.history[0].label, "original");
});
test("header, Arabic, visibility and explicit breaks survive section edits", () => {
  const source =
    "---\nname: Ahmed\nheader: []\n---\n\n## خبرة\n<!-- hidden -->\n<!-- page -->\n\nمطور";
  const m = split(source);
  const result = split(join(m, true));
  assert.equal(result.meta.name, "Ahmed");
  assert.equal(result.sections[0].body, "مطور");
  assert.ok(result.sections[0].hidden && result.sections[0].page);
});
test("only chosen sections are synced and local visibility is preserved", () => {
  const dest = make(
    "child",
    "## Work\n<!-- hidden -->\n\nold\n\n## About\n\nlocal",
  );
  const source = make("parent", "## Work\n\nnew\n\n## About\n\nother");
  const result = split(merge(dest, source, ["Work"]));
  assert.deepEqual(
    result.sections.map((s) => s.body),
    ["new", "local"],
  );
  assert.ok(result.sections[0].hidden);
});
test("new empty sections and malformed headers are handled explicitly", () => {
  assert.equal(split("## New\n\n").sections[0].body, "");
  assert.throws(() => split("---\nname: unfinished"));
});
