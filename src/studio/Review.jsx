import { useMemo, useState, useRef } from "react";
import {
  CheckCircle2,
  CircleAlert,
  FileSearch,
  ShieldCheck,
  X,
  Download,
} from "lucide-react";
import { audit, match, norm, invalidLink } from "./analysis";
import { settings } from "./paper";
import { split } from "./model";
import { extract, download } from "./files";
import "./review.css";

// Only inspect page markup that has already been sanitized for preview.
function visible(layout, doc) {
  const root = document.createElement("div");
  root.innerHTML = layout.pages.join("");
  const list = (node, selector) => Array.from(node.querySelectorAll(selector));
  const read = (node, selector) =>
    node.querySelector(selector)?.textContent.trim() || "";
  const headings = [],
    entries = [],
    skills = [],
    lines = [];
  let heading = "";
  for (const section of root.children) {
    if (section.querySelector("h2")) {
      heading = read(section, "h2");
      headings.push(heading);
    }
    const body = list(section, "li,p").map((el) => el.textContent.trim());
    lines.push(...body);
    if (/skills|technologies|competencies|مهارات|تقنيات/i.test(heading)) {
      for (const line of body)
        skills.push(...line.replace(/^[^:：]+[:：]/, "").split(/[,،;؛|]/));
    }
    if (section.querySelector(".job")) {
      const name = read(section, ".job bdi");
      entries.push({
        name,
        date: read(section, "small"),
        heading,
        text: [name, ...body].join(" "),
      });
    }
  }
  const links = list(root, "a").map((x) => x.getAttribute("href") || "");
  const meta = split(doc.content).meta;
  for (const row of meta.header)
    if (row.link && invalidLink(row.link) && !links.includes(row.link))
      links.push(row.link);
  const text = list(
    root,
    "h1,header strong,header bdi,h2,h3,.job bdi,small,p,li,td,pre,blockquote",
  )
    .map((el) => el.textContent.trim())
    .join("\n");
  return {
    text,
    entries,
    lines,
    skills,
    links,
    headings,
    name: read(root, "h1"),
    contacts: read(root, "header div"),
    overflow: layout.overflow,
    table: !!root.querySelector("table"),
    font: parseFloat(settings(doc.options).style.fontSize),
  };
}
function PdfCheck({ data, t }) {
  const [file, set] = useState(null),
    input = useRef();
  async function run(f) {
    if (!f) return;
    set({ loading: true });
    try {
      if (!/\.pdf$/i.test(f.name) || f.size > 25000000) throw Error();
      const text = await extract(f);
      const body = norm(text);
      const missing = [data.name, ...data.headings].filter(
        (x) => x && !body.includes(norm(x)),
      );
      set({ text, missing });
    } catch {
      set({ error: true });
    }
  }
  return (
    <div className="pdf-check">
      <input
        type="file"
        accept=".pdf"
        hidden
        ref={input}
        onChange={(e) => {
          run(e.target.files[0]);
          e.target.value = "";
        }}
      />
      <button disabled={file?.loading} onClick={() => input.current.click()}>
        <FileSearch />
        {t("Check exported PDF", "فحص ملف PDF بعد التصدير")}
      </button>
      <p>
        {t(
          "Compare the name and headings with the PDF text locally. No import or save.",
          "يقارن الاسم والعناوين بالنص المستخرج محليًا من الملف دون استيراده أو حفظه.",
        )}
      </p>
      {file?.loading && t("Reading…", "جارٍ الفحص…")}
      {file?.error && (
        <p role="alert">
          {t(
            "Use a readable PDF with selectable text, up to 25 MB.",
            "اختر ملف PDF قابلًا لاستخراج النص بحجم لا يزيد عن ٢٥ ميجابايت.",
          )}
        </p>
      )}
      {file?.text && (
        <>
          <b>
            {file.missing.length
              ? t("Not extracted: ", "لم يظهر في النص المستخرج: ") +
                file.missing.join(" · ")
              : t(
                  "Name and visible headings found",
                  "تم العثور على الاسم والعناوين الظاهرة",
                )}
          </b>
          <details>
            <summary>{t("View extracted text", "اعرض النص المستخرج")}</summary>
            <pre dir="auto">{file.text}</pre>
          </details>
        </>
      )}
    </div>
  );
}
export default function Review({ doc, layout, t, query, update }) {
  const data = useMemo(
    () => (layout.error ? null : visible(layout, doc)),
    [layout, doc],
  );
  const result = useMemo(
    () =>
      data &&
      match(data.text, query.job, query.custom, data.entries, query.excluded),
    [data, query],
  );
  if (!data)
    return (
      <p role="alert">
        {t(
          "Fix the Markdown header first.",
          "صحّح بيانات بداية ملف Markdown أولًا.",
        )}
      </p>
    );
  const checks = audit(data, t),
    passed = checks.filter((c) => c.ok),
    issues = checks.filter((c) => !c.ok);
  const change = (patch) => update((prev) => ({ ...prev, ...patch }));
  const input = !!(query.job.trim() || query.custom.trim());
  const count = passed.length + "/" + checks.length;
  const score = Math.round((passed.length * 100) / checks.length);
  const candidates = result.ranked.filter((e) =>
    /experience|work|project|خبر|مشروع|مشاريع/i.test(e.heading),
  );
  function report() {
    const rows = [
      doc.name,
      t("Checks passed", "الفحوصات الناجحة") + " " + count,
      ...checks.map(
        (c) =>
          (c.ok ? "✓ " : "! ") +
          c.label +
          (c.ok ? "" : " — " + c.tip + " " + c.examples.join(" · ")),
      ),
    ];
    if (result.total)
      rows.push(
        "",
        t("Keyword coverage", "تغطية الكلمات") + " " + result.score + "%",
        t("Found", "موجودة") + " — " + result.found.join(", "),
        t("Not mentioned", "غير مذكورة") + " — " + result.missing.join(", "),
        ...candidates.map((e) => e.name + " — " + e.keywords.join(", ")),
      );
    download("CV-review.txt", rows.join("\n"));
  }
  function pills(words, kind, title) {
    return words.length ? (
      <div className={"pills " + kind}>
        <b>
          {title} · {words.length}
        </b>
        <div>
          {words.map((word) => (
            <button
              key={word}
              title={
                kind === "ignored"
                  ? t("Include", "إدراج")
                  : t("Exclude", "استبعاد")
              }
              onClick={() =>
                change({
                  excluded: query.excluded.includes(word)
                    ? query.excluded.filter((x) => x !== word)
                    : [...query.excluded, word],
                })
              }
            >
              <bdi>{word}</bdi>
              {kind === "ignored" ? "+" : <X />}
            </button>
          ))}
        </div>
      </div>
    ) : null;
  }
  return (
    <div className="review">
      <div className="check-score">
        <div className="dial" style={{ "--score": score + "%" }}>
          <strong>{count}</strong>
        </div>
        <div>
          <b>{t("CV checks passed", "فحوصات ناجحة")}</b>
          <p>
            {t(
              "Local checks on the visible CV. Hiring systems may score it differently.",
              "فحوصات محلية للنسخة الظاهرة. قد تختلف نتائج أنظمة التوظيف.",
            )}
          </p>
        </div>
      </div>
      <div className="job-input">
        <label htmlFor="job-description">
          {t("Job description", "وصف الوظيفة")}
        </label>
        {input && (
          <button onClick={() => update({ job: "", custom: "", excluded: [] })}>
            {t("Clear", "مسح")}
          </button>
        )}
      </div>
      <textarea
        id="job-description"
        dir="auto"
        rows="4"
        maxLength={30000}
        value={query.job}
        placeholder={t(
          "Paste a job listing to compare its requirements…",
          "الصق إعلان الوظيفة لمقارنة المتطلبات…",
        )}
        onChange={(e) => change({ job: e.target.value, excluded: [] })}
      />
      <input
        dir="auto"
        aria-label={t("Extra keywords", "كلمات إضافية")}
        maxLength={1000}
        placeholder={t(
          "Extra terms, separated by commas",
          "مصطلحات إضافية، افصلها بفواصل",
        )}
        value={query.custom}
        onChange={(e) => change({ custom: e.target.value })}
      />
      {!input && (
        <p className="local">
          <ShieldCheck />
          {t(
            "The listing stays in this tab until reload.",
            "وصف الوظيفة مؤقت ويُمسح عند تحديث الصفحة.",
          )}
        </p>
      )}
      {input && (
        <div className="matches" aria-live="polite">
          {result.total ? (
            <>
              <div className="match-line">
                <strong>{result.score}%</strong>
                <b>
                  {t("Keyword coverage", "تغطية الكلمات")} ·{" "}
                  {result.found.length}/{result.total}
                </b>
              </div>
              <div className="meter">
                <div style={{ width: result.score + "%" }} />
              </div>
              {pills(
                result.missing,
                "missing",
                t("Not mentioned", "غير مذكورة"),
              )}
              {pills(result.found, "found", t("In your CV", "في سيرتك"))}
              <p>
                {t(
                  "Click a term to exclude it. Each recognized term counts once. Only add skills you can demonstrate.",
                  "اضغط على كلمة لاستبعادها. كل مصطلح معروف يُحسب مرة واحدة. أضف فقط المهارات التي مارستها.",
                )}
              </p>
            </>
          ) : (
            <p>
              {t(
                "No active terms. Add specific skills above or restore excluded terms.",
                "لا توجد كلمات للمقارنة. أضف المهارات يدويًا أو أعد الكلمات المستبعدة.",
              )}
            </p>
          )}
          {pills(result.ignored, "ignored", t("Excluded", "مستبعدة"))}
          {candidates.length > 0 && (
            <>
              <h3>{t("What to highlight", "خبرات ومشاريع تستحق الإبراز")}</h3>
              <p>
                {t(
                  "Emphasize these examples in a tailored copy, ranked by shared terms.",
                  "أبرز الأمثلة دي في نسخة مخصصة. الترتيب حسب عدد الكلمات المشتركة.",
                )}
              </p>
              {candidates.slice(0, 5).map((e, i) => (
                <div className="evidence" key={i}>
                  <bdi>{e.name}</bdi>
                  <small>{e.keywords.join(" · ")}</small>
                </div>
              ))}
            </>
          )}
        </div>
      )}
      <h3>
        {issues.length
          ? t("Review these items", "نقاط للمراجعة")
          : t("All checks passed", "اجتزت كل الفحوصات")}
      </h3>
      {issues.map((c) => (
        <div key={c.label} className="issue">
          <CircleAlert />
          <div>
            <b>{c.label}</b>
            <p>{c.tip}</p>
            {c.examples.slice(0, 4).map((x, i) => (
              <blockquote key={i} dir="auto">
                {x.slice(0, 150)}
                {x.length > 150 ? "…" : ""}
              </blockquote>
            ))}
          </div>
        </div>
      ))}
      <details>
        <summary>
          {t("Passed checks", "الفحوصات الناجحة")} · {passed.length}
        </summary>
        {passed.map((c) => (
          <div className="pass" key={c.label}>
            <CheckCircle2 />
            {c.label}
          </div>
        ))}
      </details>
      <details>
        <summary>{t("Text in reading order", "النص بترتيب القراءة")}</summary>
        <pre dir="auto">{data.text}</pre>
      </details>
      <PdfCheck data={data} t={t} />
      <button className="primary" onClick={report}>
        <Download />
        {t("Download review", "تنزيل التقرير")}
      </button>
    </div>
  );
}
