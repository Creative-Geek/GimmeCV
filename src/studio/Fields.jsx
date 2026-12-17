import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
  BookOpen,
} from "lucide-react";
import { join, split } from "./model";
import { plain, themes } from "./paper";
export function Fields({ doc, edit, t }) {
  const [drag, setDrag] = useState(-1);
  let model;
  try {
    model = split(doc.content);
  } catch (e) {
    return <p role="alert">{e.message}</p>;
  }
  const { meta, sections } = model;
  const update = (header = false) => edit({ content: join(model, header) });
  const move = (i, j) => {
    if (i < 0 || j < 0 || j >= sections.length || i === j) return;
    sections.splice(j, 0, ...sections.splice(i, 1));
    update();
  };
  function setSection(s, data) {
    Object.assign(s, data);
    update();
  }

  return (
    <>
      <details open className="entry">
        <summary>{t("Personal information", "البيانات الشخصية")}</summary>
        <label>
          {t("Full name", "الاسم")}
          <input
            dir="auto"
            value={meta.name}
            onChange={(e) => {
              meta.name = e.target.value;
              update(true);
            }}
          />
        </label>
        {meta.header.map((h, i) => (
          <div className="row" key={i}>
            <input
              dir="auto"
              aria-label={
                t("Contact or title", "بيانات أو مسمى") + " " + (i + 1)
              }
              placeholder={
                i === 0 ? t("Job title", "المسمى الوظيفي") : t("Text", "النص")
              }
              value={h.text.includes("<") ? plain(h.text) : h.text}
              onChange={(e) => {
                h.text = e.target.value;
                update(true);
              }}
            />
            <input
              dir="ltr"
              aria-label={"URL " + (i + 1)}
              placeholder="URL"
              value={h.link || ""}
              onChange={(e) => {
                h.link = e.target.value;
                update(true);
              }}
            />
            <button
              title={t("Remove", "حذف")}
              onClick={() => {
                meta.header.splice(i, 1);
                update(true);
              }}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        <button
          onClick={() => {
            meta.header.push({ text: "" });
            update(true);
          }}
        >
          <Plus />
          {t("Add field", "أضف حقل")}
        </button>
      </details>
      {model.intro.trim() && (
        <label>
          {t("Introduction", "المقدمة")}
          <textarea
            rows={8}
            dir="auto"
            value={model.intro.trimEnd()}
            onChange={(e) => {
              model.intro = e.target.value;
              update();
            }}
          />
        </label>
      )}
      {sections.map((s, i) => {
        const lines = s.body.split("\n");
        const entries =
          /^\*\*.+\*\*/.test(lines[0]) && lines[1]?.startsWith("~ ")
            ? s.body.split(/\n\n(?=\*\*.+\n~ )/)
            : null;
        return (
          <details
            className="entry"
            key={i}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(drag, i);
              setDrag(-1);
            }}
          >
            <summary>
              <span
                className="grip"
                draggable
                onDragEnd={() => setDrag(-1)}
                onDragStart={(e) => {
                  setDrag(i);
                  e.dataTransfer.setData("text/plain", String(i));
                }}
              >
                <GripVertical />
              </span>
              <span className="grow">
                {s.title || t("New section", "قسم جديد")}
              </span>
              <button
                title={t("Move up", "لأعلى")}
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                <ChevronUp />
              </button>
              <button
                title={t("Move down", "لأسفل")}
                disabled={i === sections.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ChevronDown />
              </button>
              <button
                className={s.page ? "on" : ""}
                title={t("Start on new page", "ابدأ في صفحة جديدة")}
                onClick={() => {
                  s.heading = s.title;
                  s.page = !s.page;
                  edit({
                    content: join(model),
                    options: { ...doc.options, ignoreBreaks: false },
                  });
                }}
              >
                <BookOpen />
              </button>
              <button
                title={t("Toggle visibility", "إظهار أو إخفاء")}
                onClick={() => setSection(s, { hidden: !s.hidden })}
              >
                {s.hidden ? <EyeOff /> : <Eye />}
              </button>
            </summary>
            <label>
              {t("Heading", "العنوان")}
              <input
                dir="auto"
                value={s.title}
                onChange={(e) =>
                  setSection(s, {
                    heading: e.target.value,
                    title: e.target.value,
                  })
                }
              />
            </label>
            {entries ? (
              entries.map((v, j) => {
                const [line, date, ...rest] = v.split("\n");
                const title = line.match(/^\*\*(.*?)\*\*(.*)$/);
                const change = (a, b, c) => {
                  entries[j] = a + "\n" + b + "\n\n" + c;
                  setSection(s, { body: entries.join("\n\n") });
                };
                return (
                  <fieldset key={j}>
                    <legend>
                      {t("Entry", "عنصر")} {j + 1}
                    </legend>
                    <label>
                      {t("Role or project", "الدور أو المشروع")}
                      <input
                        dir="auto"
                        value={title?.[1].replace(/,$/, "") || ""}
                        onChange={(e) =>
                          change(
                            "**" + e.target.value + ",**" + (title?.[2] || ""),
                            date,
                            rest.join("\n").trimStart(),
                          )
                        }
                      />
                    </label>
                    <label>
                      {t("Organization or tools", "الجهة أو الأدوات")}
                      <input
                        dir="auto"
                        value={(title?.[2] || "")
                          .replace(/^[ |_]*/, "")
                          .replace(/_$/, "")}
                        onChange={(e) =>
                          change(
                            "**" + title[1] + "** _" + e.target.value + "_",
                            date,
                            rest.join("\n").trimStart(),
                          )
                        }
                      />
                    </label>
                    <label>
                      {t("Dates", "التاريخ")}
                      <input
                        dir="auto"
                        value={date.slice(2)}
                        onChange={(e) =>
                          change(
                            line,
                            "~ " + e.target.value,
                            rest.join("\n").trimStart(),
                          )
                        }
                      />
                    </label>
                    <label>
                      {t("Description", "الوصف")}
                      <textarea
                        dir="auto"
                        rows={5}
                        value={rest.join("\n").replace(/^\n/, "")}
                        onChange={(e) => change(line, date, e.target.value)}
                      />
                    </label>
                    <button
                      onClick={() => {
                        entries.splice(j, 1);
                        setSection(s, { body: entries.join("\n\n") });
                      }}
                    >
                      <Trash2 />
                      {t("Remove entry", "حذف العنصر")}
                    </button>
                  </fieldset>
                );
              })
            ) : (
              <textarea
                dir="auto"
                rows={6}
                value={s.body}
                onChange={(e) => setSection(s, { body: e.target.value })}
              />
            )}
            <div className="row">
              {(entries || !s.body) && (
                <button
                  onClick={() =>
                    setSection(s, {
                      body:
                        (s.body ? s.body + "\n\n" : "") +
                        "**" +
                        t("New role", "دور جديد") +
                        ",** _" +
                        t("Company", "الشركة") +
                        "_\n~ " +
                        t("Dates", "التاريخ") +
                        "\n\n- " +
                        t("Description", "الوصف"),
                    })
                  }
                >
                  <Plus />
                  {t("Entry", "عنصر")}
                </button>
              )}
              <button
                onClick={() => {
                  if (confirm(t("Remove section?", "حذف القسم؟"))) {
                    sections.splice(i, 1);
                    update();
                  }
                }}
              >
                <Trash2 />
                {t("Section", "القسم")}
              </button>
            </div>
          </details>
        );
      })}
      <button
        className="add"
        onClick={() => {
          sections.push({ heading: t("New section", "قسم جديد"), body: "" });
          update();
        }}
      >
        <Plus />
        {t("Add section", "إضافة قسم")}
      </button>
    </>
  );
}
export function Design({ doc, edit, t, optimize }) {
  const o = doc.options;
  const set = (props) => edit({ options: { ...o, ...props } });
  return (
    <>
      <div className="row">
        <button onClick={() => optimize(1)}>
          {t("Fit one page", "صفحة واحدة")}
        </button>
        <button onClick={() => optimize(2)}>
          {t("Fit two pages", "صفحتان")}
        </button>
      </div>
      <h3>{t("Templates", "القوالب")}</h3>
      <div className="gallery">
        {Object.entries(themes).map(([key, [label, font, color]]) => (
          <button
            key={key}
            className={o.theme === key ? "chosen" : ""}
            onClick={() => set({ theme: key, font: null, color: null })}
          >
            <span
              style={{
                fontFamily: font,
                color,
                textAlign: ["modern", "editorial"].includes(key)
                  ? "start"
                  : "center",
              }}
            >
              {t("Your name", "اسمك")}
              <i />
              <i />
              <i />
            </span>
            {label}
          </button>
        ))}
      </div>
      <label>
        {t("Page direction", "اتجاه الصفحة")}
        <select
          value={o.dir || "auto"}
          onChange={(e) => set({ dir: e.target.value })}
        >
          <option value="auto">Auto</option>
          <option value="rtl">RTL — العربية</option>
          <option value="ltr">LTR — English</option>
        </select>
      </label>
      <div className="row">
        <label>
          {t("Typeface", "الخط")}
          <select
            value={o.font || ""}
            onChange={(e) => set({ font: e.target.value })}
          >
            {[
              "",
              "Arial",
              "Georgia",
              "Calibri",
              "Times New Roman",
              "Tahoma",
            ].map((f) => (
              <option key={f} value={f}>
                {f || "Default"}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Accent", "اللون")}
          <input
            type="color"
            value={o.color || themes[o.theme]?.[2] || "#202c39"}
            onChange={(e) => set({ color: e.target.value })}
          />
        </label>
      </div>
      {Object.entries({
        fontSize: t("Font size", "حجم الخط"),
        lineHeight: t("Line spacing", "تباعد السطور"),
        marginTop: t("Top", "أعلى"),
        marginBottom: t("Bottom", "أسفل"),
        marginLeft: t("Left", "يسار"),
        marginRight: t("Right", "يمين"),
      }).map(([k, label]) => {
        const [a, b, c] =
          k === "fontSize"
            ? [10, 24, 0.25]
            : k === "lineHeight"
              ? [1, 2, 0.01]
              : [8, 140, 1];
        return (
          <label key={k}>
            {label} · {o[k]}
            <input
              type="range"
              min={a}
              max={b}
              step={c}
              value={parseFloat(o[k])}
              onChange={(e) =>
                set({ [k]: e.target.value + (k === "lineHeight" ? "" : "px") })
              }
            />
          </label>
        );
      })}
      <label>
        <input
          type="checkbox"
          checked={!o.ignoreBreaks}
          onChange={(e) => set({ ignoreBreaks: !e.target.checked })}
        />
        {t("Use manual page breaks", "تفعيل فواصل الصفحات")}
      </label>
    </>
  );
}
