import { unzipSync, strFromU8 } from "fflate";
import { join } from "./model";
function parseCSV(text) {
  const rows = [];
  let row = [],
    field = "",
    quoted = false;
  const s = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n") + "\n";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      if (quoted && s[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === "," || c === "\n")) {
      row.push(field.trim());
      field = "";
      if (c === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else field += c;
  }
  const keys = rows.shift() || [];
  return rows.map((r) =>
    Object.fromEntries(keys.map((k, i) => [k, r[i] || ""])),
  );
}
export async function linkedIn(file) {
  const parts = {};
  const items = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter: (x) =>
      /(^|\/)(Profile|Positions|Education|Skills|Certifications|Projects|Languages)\.csv$/i.test(
        x.name,
      ) && x.originalSize < 5000000,
  });
  for (const [path, bytes] of Object.entries(items))
    parts[path.split("/").pop().toLowerCase()] = parseCSV(strFromU8(bytes));
  if (!Object.keys(parts).length)
    throw Error("No supported LinkedIn CSV files in ZIP");
  const p = parts["profile.csv"]?.[0] || {};
  const meta = {
    name: [p["First Name"], p["Last Name"]].filter(Boolean).join(" "),
    header: [p.Headline, p["Geo Location"]]
      .filter(Boolean)
      .map((text) => ({ text })),
  };
  const sections = [];
  if (p.Summary) sections.push({ heading: "Summary", body: p.Summary });
  for (const k of [
    "Positions",
    "Education",
    "Projects",
    "Certifications",
    "Skills",
    "Languages",
  ]) {
    const rows = parts[k.toLowerCase() + ".csv"];
    if (!rows?.length) continue;
    const body = rows
      .map((r) => {
        const title =
          r.Title ||
          r["Degree Name"] ||
          r.Name ||
          r.Language ||
          r["School Name"];
        const org = r["Company Name"] || r.Authority || r["School Name"];
        const dates = [
          r["Started On"] || r["Start Date"],
          r["Finished On"] || r["End Date"],
        ]
          .filter(Boolean)
          .join(" – ");
        return [
          "**" +
            title +
            "**" +
            (org && org !== title ? " _" + org + "_" : "") +
            (dates ? "\n~ " + dates : ""),
          r.Description || r.Notes,
        ]
          .filter(Boolean)
          .join("\n\n");
      })
      .join(k === "Skills" ? ", " : "\n\n");
    sections.push({ heading: k === "Positions" ? "Experience" : k, body });
  }
  return join({ meta, sections, intro: "" }, true);
}
