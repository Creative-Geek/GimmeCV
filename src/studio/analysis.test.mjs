import { test } from "node:test";
import assert from "node:assert/strict";
import { match, audit, reversed, invalidLink } from "./analysis.js";
test("terms respect word boundaries and aliases", () => {
  const r = match(
    "JavaScript NextJS Postgres MongoDB GitHub C# C++",
    "Java JavaScript Next.js PostgreSQL SQL Git C# C++",
  );
  assert.deepEqual(r.missing.sort(), ["Git", "Java", "SQL"]);
  assert.equal(r.score, 63);
});
test("no keywords has no numeric score", () =>
  assert.equal(match("Java", "").score, null));
test("missing, repeated, excluded and custom keywords", () => {
  const r = match(
    "React.js SaaS",
    "React React AWS Docker",
    "SaaS, SaaS",
    [],
    ["AWS"],
  );
  assert.equal(r.total, 3);
  assert.deepEqual(r.missing, ["Docker"]);
  assert.deepEqual(r.ignored, ["AWS"]);
});
test("Arabic and English aliases, evidence by actual entry", () => {
  const r = match(
    "Project management Python إدارة المشاريع",
    "إدارة المشاريع، Python",
    "",
    [
      { name: "a", text: "Python" },
      { name: "b", text: "Project management Python" },
    ],
  );
  assert.equal(r.score, 100);
  assert.equal(r.ranked[0].name, "b");
});
test("dates support Arabic digits and avoid guessing ongoing work", () => {
  assert.ok(reversed("Jul 2025 – May 2025"));
  assert.ok(reversed("٠٦/٢٠٢٥ – ٠٥/٢٠٢٥"));
  assert.ok(!reversed("Jun 2025 – Present"));
  assert.ok(!reversed("2024 – 2024"));
});
test("links are validated without fetching", () => {
  assert.ok(invalidLink("not a URL"));
  assert.ok(invalidLink("mailto:wrong"));
  assert.ok(!invalidLink("https://example.com/cv"));
});
test("quality checks flag examples, respect missing data and do not mutate input", () => {
  const data = Object.freeze({
    name: "",
    contacts: "",
    links: [],
    headings: ["Skills"],
    entries: [],
    lines: ["team player", "word ".repeat(60)],
    skills: ["React", "react"],
    overflow: [2],
    table: false,
    font: 11,
  });
  const checks = audit(data, (a) => a);
  assert.equal(checks.length, 12);
  for (const label of [
    "Name",
    "Email",
    "Phone",
    "Repeated skills",
    "Paragraph length",
    "Specific language",
    "Text size",
    "Page layout",
  ])
    assert.equal(checks.find((c) => c.label === label).ok, false);
});
