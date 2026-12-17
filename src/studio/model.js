import { load, dump, JSON_SCHEMA } from "js-yaml";
import { DEFAULT_OPTIONS } from "../utils/defaults.js";
export const uid = () => crypto.randomUUID();
export function make(name, content, options = {}) {
  return {
    id: uid(),
    name,
    content,
    options: { ...DEFAULT_OPTIONS, ...options },
    time: Date.now(),
    history: [],
  };
}
export function split(raw) {
  const content = raw.replace(/\r\n/g, "\n");
  const fm = content.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!fm && content.startsWith("---\n"))
    throw Error("Close the YAML header with ---");
  const meta = fm
    ? load(fm[1], { schema: JSON_SCHEMA })
    : { name: "", header: [] };
  if (
    !meta ||
    typeof meta !== "object" ||
    Array.isArray(meta) ||
    !Array.isArray(meta.header ?? [])
  )
    throw Error("Invalid CV header");
  const [intro, ...parts] = content
    .slice(fm?.[0].length || 0)
    .split(/^##[ \t]+/m);
  return {
    meta: {
      ...meta,
      name: String(meta.name ?? ""),
      header: (meta.header || []).map((h) => ({
        text: String(h?.text ?? ""),
        ...(h?.link ? { link: String(h.link) } : {}),
      })),
    },
    raw: fm?.[0] || "",
    intro,
    sections: parts.map((p, i) => {
      const [heading, ...lines] = p.split("\n");
      return {
        title: heading.replace(/<[^>]+>/g, "").trim(),
        heading,
        hidden: lines.includes("<!-- hidden -->"),
        page:
          lines.includes("<!-- page -->") || heading.includes("cv-projects"),
        body: lines
          .filter((l) => !/^<!-- (hidden|page) -->$/.test(l))
          .join("\n")
          .replace(/^\n/, "")
          .replace(i < parts.length - 1 ? /\n\n$/ : /$/, ""),
      };
    }),
  };
}
export function join(m, header = false) {
  return (
    (header
      ? "---\n" + dump(m.meta, { lineWidth: -1, noRefs: true }) + "---\n"
      : m.raw) +
    m.intro.replace(/\n+$/, "") +
    "\n\n" +
    m.sections
      .map(
        (s) =>
          "## " +
          s.heading +
          "\n" +
          (s.hidden ? "<!-- hidden -->\n" : "") +
          (s.page ? "<!-- page -->\n" : "") +
          "\n" +
          s.body,
      )
      .join("\n\n")
  );
}
export const empty = () =>
  join(
    {
      meta: { name: "", header: [{ text: "" }] },
      intro: "",
      sections: [
        "Professional Summary",
        "Experience",
        "Education",
        "Skills",
      ].map((heading) => ({ heading, body: "" })),
    },
    true,
  );
export function snapshot(d, label = "") {
  const { name, content, options, time } = d;
  return { name, content, options, time, label };
}
export function revise(d, changes, label = "", force = false) {
  const now = Date.now();
  const keep = force || !d.history.length || now - (d.lastPoint || 0) > 45000;
  return {
    ...d,
    ...changes,
    time: now,
    ...(keep
      ? {
          lastPoint: now,
          history: [snapshot(d, label), ...d.history].slice(0, 50),
        }
      : {}),
  };
}
export function legacy(store) {
  const data = JSON.parse(store.getItem("cv_slots") || "null");
  const rows = Object.entries(data?.slots || {}).map(([id, s]) => ({
    ...make(s.name, s.content, s.options),
    id: "legacy:" + id,
    time: s.updatedAt || 0,
  }));
  const old = JSON.parse(store.getItem("cv_data") || "null");
  if (typeof old?.content === "string")
    rows.push({
      ...make(
        "Original CV",
        old.content,
        old.options ||
          Object.fromEntries(
            Object.keys(DEFAULT_OPTIONS)
              .filter((k) => k in old)
              .map((k) => [k, old[k]]),
          ),
      ),
      id: "single:old",
    });
  return { rows, active: "legacy:" + data?.active };
}
const openDB = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open("gimmecv.studio", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("documents", { keyPath: "id" });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
let db;
export async function readAll() {
  db = await openDB();
  return new Promise((resolve, reject) => {
    const r = db.transaction("documents").objectStore("documents").getAll();
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export function save(rows) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("documents", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    const store = tx.objectStore("documents");
    for (const row of rows) store.put(row);
  });
}
export function merge(target, source, titles) {
  const m = split(target.content);
  for (const s of split(source.content).sections) {
    if (!titles.includes(s.title)) continue;
    const i = m.sections.findIndex((x) => x.title === s.title);
    if (i < 0) m.sections.push(s);
    else m.sections[i] = { ...m.sections[i], body: s.body };
  }
  return join(m);
}
