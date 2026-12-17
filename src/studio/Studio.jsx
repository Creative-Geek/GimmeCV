import Review from "./Review";
import { createElement, useEffect, useMemo, useRef, useState } from "react";
import {
  FileText,
  ScanSearch,
  Palette,
  History,
  Library,
  Download,
  Upload,
  Copy,
  Undo2,
  Redo2,
  Minus,
  Plus,
  Maximize2,
  Languages,
  Moon,
  Sun,
  Link2,
  Check,
  RotateCcw,
  Trash2,
  Star,
  Save,
} from "lucide-react";
import { DEFAULT_CV } from "../utils/constants";
import { encodeForUrl, loadFromUrlFragment } from "../utils/urlEncoding";
import {
  make,
  empty,
  legacy,
  readAll,
  save,
  revise,
  snapshot,
  merge,
  split,
} from "./model";
import { fit, groups, paginate, paperCSS, settings } from "./paper";
import { Fields, Design } from "./Fields";
import { output, download, importFile } from "./files";
import "./studio.css";

const activeKey = "gimmecv.studio.active";
const initial = async () => {
  const saved = await readAll();
  const old = legacy(localStorage);
  const rows = [
    ...saved,
    ...old.rows.filter((r) => !saved.some((x) => x.id === r.id)),
  ];
  if (!rows.some((x) => !x.archived)) rows.push(make("My CV", DEFAULT_CV));
  let id = localStorage.getItem(activeKey) || old.active;
  if (location.hash.length > 1) {
    const shared = loadFromUrlFragment();
    if (shared?.content) {
      const d =
        rows.find(
          (r) =>
            r.name === "Shared CV" &&
            r.content === shared.content &&
            JSON.stringify(r.options) ===
              JSON.stringify(make("", shared.content, shared.options).options),
        ) || make("Shared CV", shared.content, shared.options);
      if (!rows.includes(d)) rows.push(d);
      id = d.id;
    }
  }
  const newRows = rows.filter((r) => !saved.some((x) => x.id === r.id));
  if (newRows.length) await save(newRows);
  return {
    rows,
    id:
      rows.find((d) => d.id === id && !d.archived)?.id ||
      rows.find((d) => !d.archived)?.id ||
      rows[0].id,
  };
};
export default function Studio() {
  const [data, set] = useState(null),
    [err, error] = useState("");
  useEffect(() => {
    initial()
      .then(set)
      .catch((e) => error(e.message));
  }, []);
  if (!data)
    return (
      <main className="boot">
        {err ? (
          <>
            {err} <a href="?classic">Open classic editor</a>
          </>
        ) : (
          "Opening your CVs…"
        )}
      </main>
    );
  return <Workspace data={data} />;
}
function Workspace({ data }) {
  const [rows, setRows] = useState(data.rows),
    [id, setId] = useState(data.id);
  const doc = rows.find((d) => d.id === id);
  const [query, updateQuery] = useState({ job: "", custom: "", excluded: [] });
  const [tab, go] = useState("content"),
    [raw, toggle] = useState(false),
    [arabic, lang] = useState(
      () => localStorage.getItem("studio.lang") === "ar",
    ),
    [dark, theme] = useState(
      () => localStorage.getItem("studio.theme") === "dark",
    );
  const [scale, zoom] = useState(0),
    [width, resize] = useState(680),
    [full, expand] = useState(false);
  const [status, mark] = useState("saved"),
    [notice, tell] = useState(""),
    [compare, look] = useState(null);
  const [target, select] = useState(""),
    [chosen, choose] = useState([]);
  const t = (a, b) => (arabic ? b : a);
  useEffect(() => {
    localStorage.setItem("studio.lang", arabic ? "ar" : "en");
    localStorage.setItem("studio.theme", dark ? "dark" : "light");
  }, [arabic, dark]);
  const canvas = useRef(),
    input = useRef(),
    past = useRef([]),
    future = useRef([]),
    seq = useRef(0);
  const master = rows.find((x) => x.id === doc.master && !x.archived);
  const available = rows.filter((x) => !x.archived);
  const layout = useMemo(() => {
    try {
      return paginate(groups(doc.content), doc.options);
    } catch (e) {
      return { error: e.message, pages: [], overflow: [] };
    }
  }, [doc.content, doc.options]);
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => resize(e.contentRect.width));
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => tell(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  function commit(...updates) {
    const n = ++seq.current;
    setRows((prev) => [
      ...updates,
      ...prev.filter((x) => !updates.some((u) => u.id === x.id)),
    ]);
    mark("saving");
    save(updates)
      .then(() => {
        if (n === seq.current) mark("saved");
      })
      .catch(() => mark("error"));
  }
  function edit(changes, force = false, label = "") {
    past.current.push(snapshot(doc));
    if (past.current.length > 100) past.current.shift();
    future.current = [];
    commit(revise(doc, changes, label, force));
  }
  function undo(back = true) {
    const entry = (back ? past : future).current.pop();
    if (!entry) return;
    (back ? future : past).current.push(snapshot(doc));
    commit(
      revise(doc, {
        content: entry.content,
        options: entry.options,
        name: entry.name,
      }),
    );
  }
  function open(d) {
    past.current = [];
    future.current = [];
    look(null);
    choose([]);
    select("");
    setId(d.id);
    localStorage.setItem(activeKey, d.id);
    go("content");
    if (location.hash)
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search,
      );
  }
  function create(blank = false, linked = false) {
    const name = prompt(
      t("CV name", "اسم السيرة"),
      blank ? "New CV" : doc.name + " — Copy",
    )?.trim();
    if (!name) return;
    const d = make(
      name,
      blank ? empty() : doc.content,
      blank ? {} : doc.options,
    );
    if (linked) {
      d.master = doc.id;
      commit({ ...doc, isMaster: true }, d);
    } else commit(d);
    open(d);
  }
  function checkpoint() {
    const label = prompt(
      t("Name this version", "اسم الإصدار"),
      new Date().toLocaleString(),
    );
    if (label !== null) commit(revise(doc, {}, label, true));
  }
  function optimize(n) {
    try {
      edit({ options: fit(doc.content, doc.options, n) }, true);
    } catch (e) {
      tell(e.message);
    }
  }
  useEffect(() => {
    function keys(e) {
      if (e.key === "Escape") expand(false);
      if (!e.ctrlKey && !e.metaKey) return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        checkpoint();
      }
      if (
        e.key.toLowerCase() === "z" &&
        !["INPUT", "TEXTAREA"].includes(e.target.tagName)
      ) {
        e.preventDefault();
        undo(!e.shiftKey);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  async function run(fn) {
    try {
      await fn();
    } catch (e) {
      tell(e.message || String(e));
    }
  }
  async function importing(files) {
    const list = (await Promise.all(files.map(importFile))).flat();
    if (!list.length) return;
    commit(...list);
    open(list.find((x) => !x.archived) || { ...doc });
    toggle(files.some((f) => /\.(docx|pdf|txt)$/i.test(f.name)));
    tell(t("Imported as separate copies", "تم الاستيراد كنسخ مستقلة"));
  }
  const backup = () =>
    download(
      "GimmeCV-backup.json",
      JSON.stringify({ version: 1, documents: rows }),
      "application/json",
    );
  const share = () =>
    run(async () => {
      if (
        !confirm(
          t(
            "Anyone with this link can read the entire source, including hidden sections. Continue?",
            "الرابط يشمل النص الكامل حتى الأقسام المخفية. متابعة؟",
          ),
        )
      )
        return;
      await navigator.clipboard.writeText(
        location.origin + location.pathname + "#" + encodeForUrl(doc),
      );
      tell(t("Link copied", "تم نسخ الرابط"));
    });
  const ratio = scale || Math.min(1, Math.max(0.25, (width - 38) / 793));
  const tabs = [
    ["content", FileText, t("Content", "المحتوى")],
    ["design", Palette, t("Design", "التصميم")],
    ["analysis", ScanSearch, t("ATS", "تحليل")],
    ["library", Library, t("My CVs", "السير")],
    ["history", History, t("History", "السجل")],
    ["files", Download, t("Files", "ملفات")],
  ];
  const invalid = layout.error || layout.overflow.length > 0;
  return (
    <div
      dir={arabic ? "rtl" : "ltr"}
      className={"studio " + (dark ? "night " : "") + (full ? "full" : "")}
    >
      <style>{paperCSS}</style>
      <div className="top">
        <strong className="brand">
          <span>G</span> GimmeCV
        </strong>
        <select
          aria-label="CV"
          value={id}
          onChange={(e) => open(rows.find((r) => r.id === e.target.value))}
        >
          {available.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <span className={"saveState " + status}>
          {status === "error" ? (
            t("Save failed — export backup", "فشل الحفظ — صدّر نسخة")
          ) : status === "saved" ? (
            <>
              <Check />
              {t("Saved locally", "محفوظ محليًا")}
            </>
          ) : (
            t("Saving…", "جارٍ الحفظ")
          )}
        </span>
        <div className="grow" />
        <button
          title="Undo"
          disabled={!past.current.length}
          onClick={() => undo()}
        >
          <Undo2 />
        </button>
        <button
          title="Redo"
          disabled={!future.current.length}
          onClick={() => undo(false)}
        >
          <Redo2 />
        </button>
        <button title="Language" onClick={() => lang(!arabic)}>
          <Languages />
          {arabic ? "EN" : "ع"}
        </button>
        <button title="Theme" onClick={() => theme(!dark)}>
          {dark ? <Sun /> : <Moon />}
        </button>
        <button title="Share" onClick={share}>
          <Link2 />
        </button>
        <button
          className="primary"
          disabled={!!invalid}
          onClick={() => window.print()}
        >
          <Download />
          PDF
        </button>
      </div>
      <div className="desk">
        <nav>
          {tabs.map(([key, Icon, label]) => (
            <button
              key={key}
              className={tab === key ? "active" : ""}
              onClick={() => {
                go(key);
                expand(false);
              }}
            >
              {createElement(Icon)}
              {label}
            </button>
          ))}
        </nav>
        <aside key={id + tab}>
          <div className="heading">
            <h2>{tabs.find((x) => x[0] === tab)[2]}</h2>
            {tab === "content" && (
              <div className="switch">
                <button
                  className={!raw ? "selected" : ""}
                  onClick={() => toggle(false)}
                >
                  {t("Visual", "مرئي")}
                </button>
                <button
                  className={raw ? "selected" : ""}
                  onClick={() => toggle(true)}
                >
                  Markdown
                </button>
              </div>
            )}
          </div>
          {tab === "content" &&
            (raw ? (
              <textarea
                dir="auto"
                aria-label="Markdown"
                className="source"
                value={doc.content}
                onChange={(e) => edit({ content: e.target.value })}
              />
            ) : (
              <Fields doc={doc} edit={edit} t={t} />
            ))}
          {tab === "analysis" && (
            <Review
              doc={doc}
              layout={layout}
              t={t}
              query={query}
              update={updateQuery}
            />
          )}
          {tab === "design" && (
            <Design doc={doc} edit={edit} t={t} optimize={optimize} />
          )}
          {tab === "library" && (
            <>
              <div className="row">
                <button onClick={() => create(true)}>
                  <Plus />
                  {t("New CV", "جديد")}
                </button>
                <button onClick={() => create()}>
                  <Copy />
                  {t("Duplicate", "نسخ")}
                </button>
                <button
                  onClick={() => {
                    const name = prompt(t("Rename", "إعادة التسمية"), doc.name);
                    if (name?.trim()) edit({ name }, true);
                  }}
                >
                  {t("Rename", "تسمية")}
                </button>
              </div>
              <h3>{t("Master CV", "السيرة الرئيسية")}</h3>
              {master ? (
                <p>
                  {t("Linked to", "مرتبط بـ")} {master.name}
                </p>
              ) : (
                <button className="add" onClick={() => create(false, true)}>
                  <Star />
                  {t(
                    "Create linked version from this CV",
                    "إنشاء نسخة مرتبطة بالسيرة الحالية",
                  )}
                </button>
              )}
              {doc.isMaster && (
                <>
                  <select
                    value={target}
                    onChange={(e) => {
                      select(e.target.value);
                      choose([]);
                    }}
                  >
                    <option value="">
                      {t("Update a linked CV…", "تحديث نسخة مرتبطة")}
                    </option>
                    {available
                      .filter((x) => x.master === id)
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))}
                  </select>
                  {target && !layout.error && (
                    <>
                      {split(doc.content).sections.map((s, i) => (
                        <label key={i}>
                          <input
                            type="checkbox"
                            checked={chosen.includes(s.title)}
                            onChange={(e) =>
                              choose(
                                e.target.checked
                                  ? [...chosen, s.title]
                                  : chosen.filter((x) => x !== s.title),
                              )
                            }
                          />
                          {s.title}
                        </label>
                      ))}
                      <button
                        disabled={!chosen.length}
                        onClick={() =>
                          run(() => {
                            const dest = available.find((x) => x.id === target);
                            if (
                              !confirm(
                                t(
                                  "Replace selected sections in ",
                                  "استبدال الأقسام المختارة في ",
                                ) +
                                  dest.name +
                                  "?",
                              )
                            )
                              return;
                            commit(
                              revise(
                                dest,
                                { content: merge(dest, doc, chosen) },
                                "Before sync",
                                true,
                              ),
                            );
                            choose([]);
                            tell(t("Version updated", "تم تحديث النسخة"));
                          })
                        }
                      >
                        {t("Sync selected sections", "تحديث الأقسام")}
                      </button>
                    </>
                  )}
                </>
              )}
              <h3>
                {t("All CVs", "كل السير")} · {available.length}
              </h3>
              {rows.map((d) => (
                <div key={d.id} className="item">
                  <button
                    className="grow"
                    disabled={d.archived || id === d.id}
                    onClick={() => open(d)}
                  >
                    {d.isMaster ? "★ " : d.master ? "↳ " : ""}
                    {d.name}
                  </button>
                  <button
                    disabled={!d.archived && available.length === 1}
                    title={d.archived ? "Restore" : "Archive"}
                    onClick={() => {
                      if (d.id === id) open(available.find((x) => x.id !== id));
                      commit({ ...d, archived: !d.archived });
                      if (d.id === target) select("");
                    }}
                  >
                    {d.archived ? (
                      <>
                        <RotateCcw />
                        {t("Restore", "استعادة")}
                      </>
                    ) : (
                      <Trash2 />
                    )}
                  </button>
                </div>
              ))}
              <p>
                {t(
                  "Original saves remain in the classic editor. Studio edits independent copies.",
                  "النسخ الأصلية محفوظة في المحرر القديم. التعديلات هنا على نسخ منفصلة.",
                )}
              </p>
              <a href="?classic">{t("Classic editor", "المحرر القديم")}</a>
            </>
          )}

          {tab === "history" && (
            <>
              <button className="primary" onClick={checkpoint}>
                <Save />
                {t("Save named version", "حفظ إصدار باسم")}
              </button>
              <p>
                {t(
                  "Up to 50 snapshots per CV. Restoring creates a new checkpoint.",
                  "آخر ٥٠ إصدارًا لكل سيرة. الاستعادة تحفظ الوضع الحالي أولًا.",
                )}
              </p>
              {doc.history.map((h, i) => (
                <div className="item" key={i}>
                  <button className="grow" onClick={() => look(h)}>
                    {h.label || new Date(h.time).toLocaleString()}
                  </button>
                  <button
                    title="Restore version"
                    onClick={() => {
                      edit(
                        {
                          content: h.content,
                          options: h.options || doc.options,
                        },
                        true,
                        "Before restore",
                      );
                      look(null);
                    }}
                  >
                    <RotateCcw />
                  </button>
                </div>
              ))}
              {compare && (
                <>
                  <h3>
                    {t("Changes since snapshot", "التغييرات منذ الإصدار")}
                  </h3>
                  <div className="diff" dir="auto">
                    {[
                      ...compare.content
                        .split("\n")
                        .filter((x) => !doc.content.split("\n").includes(x))
                        .map((x) => "- " + x),
                      ...doc.content
                        .split("\n")
                        .filter((x) => !compare.content.split("\n").includes(x))
                        .map((x) => "+ " + x),
                    ].map((x, i) => (
                      <p
                        key={i}
                        className={x.startsWith("+") ? "plus" : "minus"}
                      >
                        {x}
                      </p>
                    ))}
                    <pre>{compare.content}</pre>
                  </div>
                </>
              )}
            </>
          )}
          {tab === "files" && (
            <>
              <input
                hidden
                type="file"
                multiple
                accept=".md,.txt,.json,.pdf,.docx,.zip"
                ref={input}
                onChange={(e) => {
                  const files = [...e.target.files];
                  e.target.value = "";
                  run(() => importing(files));
                }}
              />
              <button className="add" onClick={() => input.current.click()}>
                <Upload />
                {t("Import files", "استيراد ملفات")}
              </button>
              <p>
                {t(
                  "Markdown, JSON Resume, LinkedIn ZIP, backups, TXT, PDF and DOCX. PDF and Word import text only. Review the result in Markdown.",
                  "يدعم LinkedIn ZIP وMarkdown وJSON Resume والنسخ الاحتياطية وTXT. يتم استيراد النص فقط من PDF وWord. راجع النص في Markdown.",
                )}
              </p>
              <h3>{t("Export current CV", "تصدير السيرة الحالية")}</h3>
              <div className="exports">
                {["pdf", "docx", "md", "json", "html", "png"].map((k) => (
                  <button
                    key={k}
                    disabled={!!invalid && k !== "md"}
                    onClick={() =>
                      run(() =>
                        k === "pdf"
                          ? window.print()
                          : output(k, doc, [
                              ...canvas.current.querySelectorAll(".sheet"),
                            ]),
                      )
                    }
                  >
                    <Download />
                    {k.toUpperCase()}
                  </button>
                ))}
              </div>
              <p>
                {t(
                  "Markdown and JSON include hidden sections. For PDF, print at 100% with no margins or browser headers.",
                  "ملفات Markdown وJSON تشمل الأقسام المخفية. للطباعة اختر ١٠٠٪ وبدون هوامش أو ترويسات.",
                )}
              </p>
              <button
                onClick={() =>
                  run(() => {
                    const items = legacy(localStorage).rows.map((x) =>
                      make(x.name, x.content, x.options),
                    );
                    if (!items.length)
                      return tell(
                        t("No classic saves found", "لا توجد نسخ قديمة"),
                      );
                    commit(...items);
                    open(items[0]);
                  })
                }
              >
                <Copy />
                {t(
                  "Import fresh copies from Classic",
                  "نسخ جديدة من المحرر القديم",
                )}
              </button>
              <h3>{t("Backup", "نسخة احتياطية")}</h3>
              <button onClick={backup}>
                <Download />
                {t("All CVs and history", "كل السير وسجل التعديلات")}
              </button>
            </>
          )}
        </aside>
        <main className="preview">
          <div className="controls">
            <b>{t("Preview", "معاينة")}</b>
            <span>
              {layout.pages.length}{" "}
              {t(layout.pages.length === 1 ? "page" : "pages", "صفحات")} · A4
            </span>
            <div className="grow" />
            <button
              title="Zoom out"
              onClick={() => zoom(Math.max(0.25, ratio - 0.1))}
            >
              <Minus />
            </button>
            <button title="Fit width" onClick={() => zoom(0)}>
              {Math.round(ratio * 100)}%
            </button>
            <button
              title="Zoom in"
              onClick={() => zoom(Math.min(2, ratio + 0.1))}
            >
              <Plus />
            </button>
            <button title="Fullscreen" onClick={() => expand(!full)}>
              <Maximize2 />
            </button>
          </div>
          {invalid && (
            <div role="alert">
              {layout.error ||
                t("Oversized block on page ", "عنصر أكبر من الصفحة ") +
                  layout.overflow.join(", ")}
            </div>
          )}
          <div className="canvas" ref={canvas} dir="ltr">
            {layout.pages.map((html, i) => (
              <div
                className="holder"
                key={i}
                style={{ width: 793 * ratio, height: 1122 * ratio }}
              >
                <div
                  className="sizer"
                  style={{ transform: "scale(" + ratio + ")" }}
                >
                  <article
                    {...settings(doc.options)}
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
      {notice && (
        <div className="notice" role="status" onClick={() => tell("")}>
          {notice}
        </div>
      )}
    </div>
  );
}
