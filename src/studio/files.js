import { make, join, split, uid } from "./model";
import { plain, paperCSS } from "./paper";
export function download(name, value, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    value instanceof Blob ? value : new Blob([value], { type }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function resume(data) {
  const b = data.basics || {};
  const meta = {
    name: b.name || "",
    header: [
      b.label,
      b.email,
      b.phone,
      b.url,
      b.location?.city,
      ...(b.profiles || []).map((x) => x.url),
    ]
      .filter(Boolean)
      .map((text) => ({
        text,
        link: /^https?:/.test(text)
          ? text
          : text.includes("@")
            ? "mailto:" + text
            : "",
      })),
  };
  const sections = [];
  const add = (heading, body) => body && sections.push({ heading, body });
  add("Summary", b.summary);
  for (const key of [
    "work",
    "education",
    "projects",
    "volunteer",
    "certificates",
    "awards",
    "skills",
    "languages",
  ]) {
    const rows = data[key] || [];
    add(
      key[0].toUpperCase() + key.slice(1),
      rows
        .map((x) => {
          const title = [
            x.position,
            x.name,
            x.institution,
            x.studyType,
            x.area,
            x.language,
            x.fluency,
            x.organization,
            x.issuer,
            x.title,
          ]
            .filter(Boolean)
            .join(" · ");
          const dates = [x.startDate || x.date, x.endDate]
            .filter(Boolean)
            .join(" – ");
          return [
            "**" + title + "**" + (dates ? "\n~ " + dates : ""),
            x.summary || x.description,
            (x.keywords || []).join(", "),
            ...(x.highlights || []).map((t) => "- " + t),
          ]
            .filter(Boolean)
            .join("\n\n");
        })
        .join("\n\n"),
    );
  }
  return join({ meta, sections, intro: "" }, true);
}
export async function extract(file) {
  const buf = await file.arrayBuffer();
  if (/\.docx$/i.test(file.name)) {
    const mammoth = await import("mammoth/mammoth.browser.js");
    return (
      await (mammoth.default || mammoth).extractRawText({ arrayBuffer: buf })
    ).value;
  }
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = (
    await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
  ).default;
  const task = pdf.getDocument({ data: buf, isEvalSupported: false });
  const doc = await task.promise;
  let result = "";
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      result +=
        (await page.getTextContent()).items
          .map((t) => (t.str || "") + (t.hasEOL ? "\n" : " "))
          .join("") + "\n\n";
    }
  } finally {
    await task.destroy?.();
  }
  if (!result.trim()) throw Error("PDF has no text layer");
  return result;
}
export async function importFile(f) {
  if (f.size > 25000000) throw Error("Maximum file size is 25 MB");
  const name = f.name.replace(/\.[^.]+$/, "");
  if (/\.(pdf|docx)$/i.test(f.name))
    return [make(name, (await extract(f)).trim().replace(/\n/g, "\n\n"))];
  if (/\.zip$/i.test(f.name))
    return [make(name, await (await import("./linkedin")).linkedIn(f))];
  let content = await f.text();
  if (/\.json$/i.test(f.name)) {
    const data = JSON.parse(content);
    if (data.basics && !data.gimmecv) return [make(name, resume(data))];
    const list = data.documents || [data.gimmecv || data];
    if (
      !Array.isArray(list) ||
      !list.length ||
      list.some((x) => typeof x.content !== "string")
    )
      throw Error("Invalid backup");
    const ids = new Map(list.map((x) => [x.id, uid()]));
    return list.map((x) => ({
      ...make(String(x.name || name), x.content, x.options),
      id: x.id ? ids.get(x.id) : uid(),
      master: x.master ? ids.get(x.master) : null,
      history: (Array.isArray(x.history) ? x.history : [])
        .filter((h) => typeof h.content === "string")
        .slice(0, 50),
      archived: !!x.archived,
    }));
  }
  return [make(name, content)];
}
export async function output(kind, d, papers) {
  const name = d.name.replace(/[\\/:*?"<>|]/g, "-");
  if (kind === "md") return download(name + ".md", d.content);
  if (kind === "json") {
    const { meta } = split(d.content);
    const fields = meta.header.map((h) => plain(h.text));
    const basics = {
      name: meta.name,
      label: fields[0],
      email: fields.find((t) => t.includes("@")),
      phone: fields.find((t) => /^\+?\d/.test(t)),
      url: meta.header.find((h) => /^https:/.test(h.link))?.link,
    };
    const resumeData = {
      basics,
      work: [],
      projects: [],
      education: [],
      skills: [],
      languages: [],
      volunteer: [],
    };
    let key = "";
    for (const s of papers.flatMap((p) => [...p.querySelectorAll("section")])) {
      const title = s.querySelector("h2")?.textContent.toLowerCase();
      if (title)
        key =
          Object.keys(resumeData).find((k) => title.includes(k)) ||
          (/experience/.test(title)
            ? "work"
            : /summary/.test(title)
              ? "summary"
              : /leadership/.test(title)
                ? "volunteer"
                : "");
      const content = [...s.querySelectorAll("p,li")].map((e) => e.textContent);
      if (key === "summary") basics.summary = content.join(" ");
      if (key === "skills")
        for (const line of content) {
          const [name, ...rest] = line.split(":");
          resumeData.skills.push({
            name,
            keywords: rest
              .join(":")
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean),
          });
        }
      if (key === "languages")
        for (const line of content)
          for (const l of line.split("|"))
            resumeData.languages.push({
              language: l.split("(")[0].trim(),
              fluency: l.split("(")[1]?.replace(")", ""),
            });
      const role = s.querySelector(".job bdi");
      if (
        role &&
        ["work", "education", "projects", "volunteer"].includes(key)
      ) {
        const [name, ...org] = role.textContent.split(/, | \| /);
        const company = org.join(", ");
        const item =
          key === "projects"
            ? { name, keywords: org }
            : key === "education"
              ? { institution: content[0] || company, studyType: name }
              : key === "volunteer"
                ? { position: name, organization: company }
                : { position: name, name: company };
        const dates =
          s.querySelector("small")?.textContent.split(/ [–-] /) || [];
        for (const [i, field] of ["startDate", "endDate"].entries()) {
          const value = dates[i]?.trim();
          if (/^\d{4}$/.test(value)) item[field] = value;
          else if (
            /^[A-Za-z]{3} \d{4}$/.test(value) &&
            Number.isFinite(Date.parse("1 " + value + " UTC"))
          )
            item[field] = new Date("1 " + value + " UTC")
              .toISOString()
              .slice(0, 7);
        }
        if (key !== "education") item.highlights = content;
        resumeData[key].push(item);
      }
    }
    return download(
      name + ".json",
      JSON.stringify(
        {
          ...resumeData,
          gimmecv: { name: d.name, content: d.content, options: d.options },
        },
        null,
        2,
      ),
      "application/json",
    );
  }
  if (kind === "html")
    return download(
      name + ".html",
      '<!doctype html><meta charset="utf-8"><style>' +
        paperCSS +
        "body{margin:0} @page{size:A4;margin:0}.sheet{break-after:page}.sheet:last-child{break-after:auto}</style>" +
        papers.map((p) => p.outerHTML).join(""),
      "text/html",
    );
  if (kind === "png") {
    const { toBlob } = await import("html-to-image");
    const { zipSync } = await import("fflate");
    const files = {};
    for (const [i, p] of papers.entries()) {
      const blob = await toBlob(p, {
        pixelRatio: 2,
        skipFonts: true,
        style: { zoom: 1, transform: "none" },
      });
      if (!blob) throw Error("Image export failed");
      if (papers.length === 1) return download(name + ".png", blob);
      files["page-" + (i + 1) + ".png"] = new Uint8Array(
        await blob.arrayBuffer(),
      );
    }
    return download(
      name + ".zip",
      zipSync(files, { level: 0 }),
      "application/zip",
    );
  }
  if (kind === "docx") {
    const { Document, Packer, Paragraph, TextRun } = await import("docx");
    const sections = papers.map((p) => ({
      properties: {
        page: { margin: { top: 500, bottom: 500, left: 600, right: 600 } },
      },
      children: [...p.querySelectorAll("header,h2,h3,.job,p,li")].flatMap(
        (el) => {
          const lines = el.matches("header")
            ? [...el.children].map((c) => c.innerText)
            : [el.innerText];
          return lines.map(
            (t) =>
              new Paragraph({
                bidirectional: p.matches(":dir(rtl)"),
                spacing: { after: 65 },
                ...(el.matches("li") ? { bullet: { level: 0 } } : {}),
                children: [
                  new TextRun({
                    text: t,
                    bold: el.matches("h2,h3,.job,header"),
                    size: el.matches("h2") ? 24 : 20,
                  }),
                ],
              }),
          );
        },
      ),
    }));
    download(name + ".docx", await Packer.toBlob(new Document({ sections })));
  }
}
