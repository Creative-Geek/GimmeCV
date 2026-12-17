import MarkdownIt from "markdown-it";
import DOMPurify from "dompurify";
import { split } from "./model";
const md = new MarkdownIt({ html: true, linkify: false });
export const clean = (s) =>
  DOMPurify.sanitize(s, {
    ALLOWED_TAGS: [
      "strong",
      "b",
      "i",
      "em",
      "a",
      "p",
      "span",
      "li",
      "ul",
      "ol",
      "h2",
      "h3",
      "h4",
      "hr",
      "br",
      "blockquote",
      "code",
      "pre",
      "table",
      "tr",
      "td",
      "th",
      "tbody",
      "thead",
      "del",
    ],
    ALLOWED_ATTR: ["href", "title", "dir"],
  });
const esc = (s) => md.utils.escapeHtml(String(s));
export const plain = (s) => {
  const n = document.createElement("div");
  n.innerHTML = clean(s);
  return n.textContent.trim();
};
export const themes = {
  default: ["Default", "Arial", "#202c39"],
  classic: ["Classic", "Georgia", "#52282a"],
  modern: ["Modern", "Arial", "#00745e"],
  editorial: ["Editorial", "Georgia", "#233f88"],
  broadsheet: ["Broadsheet", "Times New Roman", "#202020"],
};
export const paperCSS = `.sheet,.sheet *{box-sizing:border-box}.sheet{width:793px;height:1122px;background:white;color:#212733;overflow-wrap:anywhere;display:flow-root;text-align:start;flex:none;letter-spacing:normal}.sheet section{display:flow-root}.sheet :is(h1,h2,h3,p,ul,ol,li,header,blockquote,pre){margin:0;padding:0}.sheet header{text-align:center;margin-bottom:.7em}.sheet h1{font-size:2em;line-height:1.15;color:var(--ink);letter-spacing:-.03em}.sheet header>strong{display:block;font-size:1.18em;margin:.18em 0}.sheet header div{font-size:.92em}.sheet a{color:var(--ink);text-decoration:none}.sheet h2{font-size:1.12em;margin:.72em 0 .34em;padding-bottom:.16em;text-transform:uppercase;letter-spacing:.055em;color:var(--ink);border-bottom:1.5px solid}.sheet h3{font-size:1.08em}.sheet .job{display:flex;justify-content:space-between;gap:1em;margin:.45em 0 .18em}.sheet small{font-size:.94em;white-space:nowrap}.sheet p,.sheet li{margin:.22em 0}.sheet ul,.sheet ol{padding-inline-start:1.4em}.sheet pre{white-space:pre-wrap}.sheet.modern header,.sheet.editorial header{text-align:start}.sheet.modern h2{border:0;background:#f0f5f5;padding:.25em .5em;border-inline-start:4px solid}.sheet.classic h2{text-align:center;text-transform:none;font-size:1.25em}.sheet.editorial h1{font-size:2.5em}.sheet.editorial h2{border:0;border-top:1px solid;padding-top:.35em}.sheet.broadsheet header{border-block:3px double;padding:.5em}.sheet.broadsheet h2{letter-spacing:.15em}.sheet:dir(rtl) *{letter-spacing:normal}.sheet table{max-width:100%;border-collapse:collapse}.sheet td,.sheet th{padding:3px}`;
const clamp = (n, a, b) => Math.min(b, Math.max(a, parseFloat(n) || a));
const px = (n) =>
  parseFloat(n) *
  (String(n).endsWith("mm")
    ? 96 / 25.4
    : String(n).endsWith("pt")
      ? 96 / 72
      : String(n).endsWith("cm")
        ? 96 / 2.54
        : 1);
export function settings(o) {
  const theme = Object.hasOwn(themes, o.theme) ? o.theme : "default";
  const [, font, accent] = themes[theme];
  const padding = ["Top", "Right", "Bottom", "Left"]
    .map((k) => clamp(px(o["margin" + k]), 8, 140) + "px")
    .join(" ");
  return {
    className: "sheet " + theme,
    dir: ["rtl", "ltr"].includes(o.dir) ? o.dir : "auto",
    style: {
      padding,
      fontSize: clamp(px(o.fontSize), 10, 24) + "px",
      lineHeight: clamp(o.lineHeight, 1, 2),
      fontFamily: [
        "Arial",
        "Georgia",
        "Tahoma",
        "Times New Roman",
        "Calibri",
      ].includes(o.font)
        ? o.font
        : font,
      "--ink": /^#[\da-f]{6}$/i.test(o.color) ? o.color : accent,
    },
  };
}
function chunks(text) {
  const node = document.createElement("div");
  node.innerHTML = clean(
    md.render(text.replace(/^(.+\*\*.*)\n~\s*(.+)$/gm, "$1<br>~ $2")),
  );
  const blocks = [];
  for (const el of node.children) {
    const match = el.innerHTML.match(/^([\s\S]*?)<br>\s*~\s*(.*)$/);
    if (match)
      blocks.push(
        '<div class="job"><bdi>' +
          match[1] +
          '</bdi><small dir="auto">' +
          match[2] +
          "</small></div>",
      );
    else if (
      el.tagName === "UL" &&
      blocks.at(-1)?.startsWith('<div class="job">')
    )
      blocks[blocks.length - 1] += el.outerHTML;
    else if (el.tagName === "UL")
      for (const li of el.children)
        blocks.push("<ul>" + li.outerHTML + "</ul>");
    else blocks.push(el.outerHTML);
  }
  return blocks;
}
export function groups(raw) {
  const { meta, intro, sections } = split(raw);
  const contacts = meta.header
    .map((h) => {
      const text = esc(plain(h.text));
      return /^(https?:\/\/|mailto:|tel:)/i.test(h.link)
        ? '<a href="' + esc(h.link) + '">' + text + "</a>"
        : text;
    })
    .filter(Boolean);
  const title =
    meta.header[0] &&
    !meta.header[0].link &&
    !/[@\d]/.test(plain(meta.header[0].text))
      ? contacts.shift()
      : "";
  const header =
    "<header><h1>" +
    esc(meta.name) +
    "</h1>" +
    (title ? "<strong>" + title + "</strong>" : "") +
    "<div>" +
    contacts.map((t) => "<bdi>" + t + "</bdi>").join(" · ") +
    "</div></header>";
  const result = [{ html: header }, ...chunks(intro).map((html) => ({ html }))];
  for (const s of sections.filter((x) => !x.hidden)) {
    const items = chunks(s.body);
    result.push({
      page: s.page,
      html: "<h2>" + esc(s.title) + "</h2>" + (items.shift() || ""),
    });
    result.push(...items.map((html) => ({ html })));
  }
  return result;
}
export function paginate(blocks, options) {
  const node = document.createElement("article");
  const { className, dir, style } = settings(options);
  node.className = className;
  node.dir = dir;
  Object.assign(node.style, style, {
    position: "fixed",
    left: "-20000px",
    top: "0",
    visibility: "hidden",
  });
  document.body.append(node);
  const pages = [],
    overflow = [];
  const finish = () => {
    if (node.children.length) pages.push(node.innerHTML);
    node.replaceChildren();
  };
  try {
    for (const b of blocks) {
      if (b.page && !options.ignoreBreaks) finish();
      const item = document.createElement("section");
      item.innerHTML = b.html;
      node.append(item);
      if (node.scrollHeight > node.clientHeight && node.children.length > 1) {
        item.remove();
        finish();
        node.append(item);
      }
      if (
        node.scrollHeight > node.clientHeight ||
        node.scrollWidth > node.clientWidth
      ) {
        overflow.push(pages.length + 1);
      }
    }
    finish();
    return { pages, overflow };
  } finally {
    node.remove();
  }
}
export function fit(raw, o, target) {
  const blocks = groups(raw);
  for (let i = 0; i <= 18; i++) {
    const opts = {
      ...o,
      ignoreBreaks: target === 1,
      fontSize: 16 - i * 0.25 + "px",
      lineHeight: (1.45 - i * 0.018).toFixed(2),
      marginTop: 48 - i * 1.5 + "px",
      marginBottom: 48 - i * 1.5 + "px",
      marginLeft: 52 - i + "px",
      marginRight: 52 - i + "px",
    };
    const r = paginate(blocks, opts);
    if (r.pages.length <= target && !r.overflow.length) return opts;
  }
  throw Error(
    "Content is too long to fit at a readable size. Shorten or hide a section.",
  );
}
