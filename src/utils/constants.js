export const DEFAULT_CV = `---
name: Mohamed Abdelwahab Elazab
header:
  - text: |
      <style>
      #resume-preview:has(.cv-projects) li { margin-bottom: 7px; line-height: 1.38; text-align: left; }
      #resume-preview:has(.cv-projects) p { line-height: 1.38; text-align: left; }
      #resume-preview:has(.cv-projects) .project-header { margin: 12px 0 4px; }
      #resume-preview:has(.cv-projects) h2 { margin-top: 16px; margin-bottom: 7px; }
      @media print { #resume-preview:has(.cv-projects) .resume-header-item:not(:nth-child(2)) { font-size: 13px; } #resume-preview:has(.cv-projects) [data-part="page"] { font-family: Arial, sans-serif; font-size: 15px !important; padding-top: 22px; } #resume-preview h2:has(.cv-projects) { break-before: page; margin-top: 0; } }
      </style>



      <span style="font-size: 1.35em; font-weight: 600; display: block; margin-top: -4px; margin-bottom: 6px;">
      Full-Stack Software Engineer
      </span>
  - text: <span class="iconify" data-icon="tabler:mail"></span> mohamedabdelwahabelazab@gmail.com
    link: mailto:mohamedabdelwahabelazab@gmail.com
  - text: <span class="iconify" data-icon="tabler:phone"></span> +20 106 442 5532
  - text: <span class="iconify" data-icon="tabler:map-pin"></span> Obour, Cairo, Egypt
  - text: <span class="iconify" data-icon="tabler:world"></span> Portfolio
    link: https://mohamed-elazab-portfolio.vercel.app
  - text: <span class="iconify" data-icon="tabler:brand-github"></span> GitHub
    link: https://github.com/MohamedAbdElwahabOka
  - text: <span class="iconify" data-icon="tabler:brand-linkedin"></span> LinkedIn
    link: https://linkedin.com/in/mohammed-oka
---

## Professional Summary

Full-stack software engineer with 2+ years of experience building web applications for e-commerce, hospitality, real estate, and energy clients. Responsible for the full delivery cycle, from gathering requirements directly from clients to testing and deploying applications to production.

## Professional Experience

**Software Engineer,** _Mokhtalef for Integrated Solutions_
~ Jun 2026 – Present

- Meet directly with clients to understand how they run their businesses and translate those workflows into requirements for **e-commerce and hotel management systems**.
- Build features independently across the stack, from **Next.js** interfaces to **NestJS** services and **PostgreSQL** data storage.
- Define shared API contracts that specify the data the frontend sends to each endpoint and the response it expects.
- Test features against client requirements across the interface and API, then deploy releases to production servers.

**Frontend Development Intern,** _Advanced Control Systems (ACS), Remote_
~ Jul 2026

- Built responsive monitoring dashboards using HTML, CSS, and JavaScript.
- Connected dashboards to **EcoStruxure Building Operation (EBO)** so operators could view building system data in a web browser.

**Freelance Full-Stack Developer,** _Self-employed, Remote_
~ Jul 2024 – Jun 2026

- Built and deployed client applications using React, Next.js, and Node.js. Designed data models in PostgreSQL and MongoDB to support application workflows.
- **Enza** — Developed the official website for a real estate company in Sahl Hasheesh. Optimized server-side rendering and database queries to reduce page load times.
- **Eco Solutions** — Built an interactive solar energy calculator for the company’s website so prospective customers could explore solar options before making an inquiry.

## Technical Skills

- **Languages:** TypeScript, JavaScript (ES6+), SQL, Python, Java, PHP
- **Frontend:** React, Next.js (App Router), Angular, Tailwind CSS, Redux, HTML, CSS
- **Backend:** Node.js, NestJS, Express, Spring Boot, REST APIs, JWT, role-based access control
- **Databases & ORMs:** PostgreSQL, MongoDB, Prisma, JPA, Hibernate
- **Tools & Integrations:** Git, GitHub, Postman, Vercel, Stripe

## <span class="cv-projects">Selected Projects</span>

**Telemedicine System,** _React, Node.js, Python, TensorFlow_
~ Dec 2023 – Jul 2024

- Co-developed an **ITIDA-funded** graduation project combining web and mobile applications with medical image analysis. More than 200 users tested the platform.
- Integrated a semantic segmentation model that identifies the aorta in medical scans. The project received an **A+**.

**CaseCobra,** _Next.js, TypeScript, Neon PostgreSQL, Stripe_
~ Jul 2024

- Built a drag-and-drop editor that lets customers position artwork on a phone case before placing an order.
- Integrated Stripe checkout so customers could pay for the case they customized.

**Library Management System,** _Java, Spring Boot, PostgreSQL_
~ Aug 2024

- Developed a REST API for managing books, library members, and loans.
- Modeled the relationships between books, borrowers, and loan records using JPA and Hibernate to track availability and preserve borrowing history.

**Social Media REST API,** _Node.js, Express, MongoDB_
~ Aug 2024

- Implemented password hashing with bcrypt and token-based authentication with JWT.
- Applied role-based access control to restrict API operations according to user permissions.

## Education

**Bachelor of Science in Computer Science,** _AASTMT_
~ Oct 2020 – Jun 2024

Arab Academy for Science, Technology and Maritime Transport, Aswan, Egypt

**GPA 3.42/4.00** | Academic excellence certificates for five consecutive semesters

## Leadership & Volunteering

**Vice Leader & Instructor,** _ICPC Aswan Community_
~ Oct 2022 – Aug 2023

- Designed a C++ problem-solving curriculum for 50+ new members, led training sessions, and organized programming contests.

**Head of Web,** _Google Developer Student Clubs, AAST Aswan_
~ Mar 2023 – May 2023

- Led a five-member web development team that built the chapter’s official website.

**Chairperson,** _Model Conference of the States Parties_
~ Sep 2022 – Jul 2023

- Chaired a simulation of the UN Convention against Corruption and coordinated logistics for 100+ participants with USAID and local government partners.

## Languages

Arabic (native) | English (fluent)`;

// ─── Shared CSS (layout rules identical across all themes) ─────────────────
const SHARED_CSS = `
#resume-preview p,
#resume-preview li,
#resume-preview dl {
  margin: 0;
}

#resume-preview dl {
  display: flex;
}

#resume-preview dl dt,
#resume-preview dl dd {
  flex: none;
}

#resume-preview dl dd {
  white-space: nowrap;
}

#resume-preview svg.iconify {
  vertical-align: -0.2em;
}

#resume-preview img {
  max-width: 100%;
}

#resume-preview .resume-header {
  text-align: center;
}

#resume-preview .resume-header h1 {
  text-align: center;
  line-height: 1;
  margin-bottom: 8px;
}

#resume-preview .resume-header-item {
  display: inline-block;
  margin: 0 4px;
  line-height: 1;
  margin-bottom: 5px;
}

#resume-preview .resume-header h1 + .resume-header-item {
  display: block;
}

#resume-preview .resume-header h1 + .resume-header-item::after {
  display: none;
}


#resume-preview .project-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 5px;
  margin-bottom: 3px;
}

#resume-preview .project-title {
  flex: 1;
}

#resume-preview .project-title p {
  margin: 0;
  line-height: 1.2;
  display: inline-block;
  width: 100%;
}

#resume-preview .project-title p strong,
#resume-preview .project-title p em,
#resume-preview .project-title p a {
  display: inline !important;
  white-space: normal;
}

#resume-preview .project-title p strong {
  margin-right: 2px;
}

#resume-preview .project-title p em {
  font-style: italic;
}

#resume-preview a {
  color: inherit;
  text-decoration: none;
}

#resume-preview a:hover {
  color: inherit;
  text-decoration: none;
}

#resume-preview ul,
#resume-preview ol {
  padding-left: 1.5em;
  margin: 0.1em 0;
}

#resume-preview ol {
  list-style-type: decimal;
}
`;

// ─── Theme: Classic (Merriweather — traditional serif) ─────────────────────
const CLASSIC_CSS = `
#resume-preview [data-scope="vue-smart-pages"][data-part="page"] {
  background-color: white;
  color: #000;
  font-family: 'Merriweather', serif;
  text-align: justify;
  -moz-hyphens: auto;
  -ms-hyphens: auto;
  -webkit-hyphens: auto;
  hyphens: auto;
  font-size: 12px;
  line-height: 1.4;
}

#resume-preview h1,
#resume-preview h2,
#resume-preview h3 {
  font-weight: 700;
}

#resume-preview h1 {
  font-size: 2.1em;
}

#resume-preview h2,
#resume-preview h3 {
  margin-bottom: 3px;
  font-size: 1em;
}

#resume-preview h2 {
  border-bottom: 2px solid #000;
  padding-bottom: 2px;
  margin-top: 6px;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}

#resume-preview h3 {
  margin-top: 6px;
  margin-bottom: 6px;
  display: block;
}

#resume-preview .resume-header-item:not(.no-separator)::after {
  content: " | ";
  color: #555;
  font-weight: 400;
}

#resume-preview .project-date {
  flex-shrink: 0;
  margin-left: 20px;
  font-style: italic;
  white-space: nowrap;
  color: #333;
  font-weight: 400;
}

#resume-preview ul {
  list-style-type: disc;
  margin-left: 10px;
  margin-bottom: 4px;
}

#resume-preview p {
  margin-bottom: 3px;
}
`;

// ─── Theme: Modern (Inter — clean geometric sans-serif) ───────────────────
const MODERN_CSS = `
#resume-preview [data-scope="vue-smart-pages"][data-part="page"] {
  background-color: white;
  color: #1a1a1a;
  font-family: 'Inter', sans-serif;
  text-align: justify;
  -moz-hyphens: auto;
  -ms-hyphens: auto;
  -webkit-hyphens: auto;
  hyphens: auto;
  font-size: 12px;
  line-height: 1.45;
}

#resume-preview h1,
#resume-preview h2,
#resume-preview h3 {
  font-weight: 700;
}

#resume-preview h1 {
  font-size: 2.13em;
  letter-spacing: -0.01em;
}

#resume-preview h2,
#resume-preview h3 {
  margin-bottom: 3px;
  font-size: 1.1em;
}

#resume-preview h2 {
  border-bottom: 1px solid #94a3b8;
  padding-bottom: 3px;
  margin-top: 10px;
  margin-bottom: 6px;
  letter-spacing: 0.07em;
  color: #1e293b;
}

#resume-preview h3 {
  margin-top: 6px;
  margin-bottom: 6px;
  display: block;
}

#resume-preview .resume-header-item:not(.no-separator)::after {
  content: " · ";
  color: #94a3b8;
  font-weight: 400;
}

#resume-preview .project-date {
  flex-shrink: 0;
  margin-left: 20px;
  font-style: italic;
  white-space: nowrap;
  color: #64748b;
  font-weight: 400;
}

#resume-preview ul {
  list-style-type: disc;
  margin-left: 10px;
  margin-bottom: 4px;
}

#resume-preview p {
  margin-bottom: 3px;
}
`;

// ─── Theme: Editorial (Refined / Academic / Professional Serif) ────────────
const EDITORIAL_CSS = `
#resume-preview [data-scope="vue-smart-pages"][data-part="page"] {
  background-color: white;
  color: #1a1a1a;
  font-family: 'Playfair Display', serif;
  text-align: justify;
  font-size: 12px;
  line-height: 1.6;
}

#resume-preview h1 {
  font-size: 1.9em;
  font-weight: 700;
  text-transform: none;
  letter-spacing: -0.01em;
  margin-bottom: 16px;
  line-height: 1.2;
  text-align: left;
}

#resume-preview h2 {
  border-bottom: 1px solid #eaeaea;
  padding-bottom: 2px;
  margin-top: 20px;
  margin-bottom: 10px;
  font-size: 1.2em;
  letter-spacing: 0.05em;
  font-weight: 700;
  text-transform: uppercase;
  color: #444;
}

#resume-preview h3 {
  margin-top: 10px;
  margin-bottom: 4px;
  font-size: 1.05em;
  font-weight: 700;
}

#resume-preview .resume-header {
  text-align: left;
}

#resume-preview .resume-header-item {
  margin-left: 0;
  margin-right: 8px;
  font-size: 0.95em;
}

#resume-preview .resume-header-item:not(.no-separator)::after {
  content: " · ";
  color: #ccc;
}

#resume-preview .project-date {
  font-style: normal;
  font-size: 0.9em;
  color: #777;
  font-weight: 400;
}

#resume-preview ul {
  list-style-type: disc;
  padding-left: 1.2em;
  margin-top: 6px;
}

#resume-preview ul li {
  margin-bottom: 4px;
}

#resume-preview p {
  margin-bottom: 6px;
}

#resume-preview strong {
  font-weight: 700;
  color: #000;
}
`;

// ─── Theme: Broadsheet (Traditional News / Masthead Style) ────────────────
const BROADSHEET_CSS = `
#resume-preview [data-scope="vue-smart-pages"][data-part="page"] {
  background-color: white;
  color: #111;
  font-family: 'Libre Baskerville', serif;
  text-align: justify;
  font-size: 12px;
  line-height: 1.5;
}

#resume-preview h1 {
  font-size: 2.6em;
  font-weight: 700;
  text-align: center;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
}

#resume-preview h2 {
  border-top: 2px solid #111;
  border-bottom: 1px solid #111;
  padding: 3px 0;
  margin-top: 14px;
  margin-bottom: 10px;
  font-size: 1em;
  font-weight: 700;
  text-transform: uppercase;
  text-align: center;
}

#resume-preview h3 {
  margin-top: 8px;
  margin-bottom: 4px;
  font-weight: 700;
}

#resume-preview .resume-header-item:not(.no-separator)::after {
  content: "  •  ";
  color: #444;
}

#resume-preview .project-date {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

#resume-preview ul {
  list-style-type: disc;
}
`;

// ─── Theme: Default (Noto Sans Arabic — the original) ─────────────────────
const DEFAULT_CSS = `
#resume-preview [data-scope="vue-smart-pages"][data-part="page"] {
  background-color: white;
  color: black;
  font-family: 'Noto Sans Arabic', sans-serif;
  text-align: justify;
  -moz-hyphens: auto;
  -ms-hyphens: auto;
  -webkit-hyphens: auto;
  hyphens: auto;
  font-size: 12px;
}

#resume-preview h1,
#resume-preview h2,
#resume-preview h3 {
  font-weight: bold;
}

#resume-preview h1 {
  font-size: 2.13em;
}

#resume-preview h2,
#resume-preview h3 {
  margin-bottom: 3px;
  font-size: 1.2em;
}

#resume-preview h2 {
  border-bottom-style: solid;
  border-bottom-width: 2px;
  padding-bottom: 2px;
  margin-top: 6px;
  margin-bottom: 6px;
  text-transform: uppercase;
}

#resume-preview h3 {
  margin-top: 6px;
  margin-bottom: 6px;
  display: block;
}

#resume-preview .resume-header-item:not(.no-separator)::after {
  content: "";
}

#resume-preview .project-date {
  flex-shrink: 0;
  margin-left: 20px;
  font-style: italic;
  white-space: nowrap;
  color: #333333;
}

#resume-preview ul {
  list-style-type: disc;
  margin-left: 10px;
  margin-bottom: 4px;
}

#resume-preview p {
  margin-bottom: 3px;
}
`;

// ─── Theme registry ───────────────────────────────────────────────────────
export const THEMES = {
  default: { label: "Default", css: SHARED_CSS + DEFAULT_CSS, font: "Noto Sans Arabic" },
  classic: { label: "Classic", css: SHARED_CSS + CLASSIC_CSS, font: "Merriweather" },
  modern: { label: "Modern", css: SHARED_CSS + MODERN_CSS, font: "Inter" },
  editorial: { label: "Editorial", css: SHARED_CSS + EDITORIAL_CSS, font: "Playfair Display" },
  broadsheet: { label: "Broadsheet", css: SHARED_CSS + BROADSHEET_CSS, font: "Libre Baskerville" },
};

export const THEME_KEYS = Object.keys(THEMES);

/** Get the combined CSS for a theme (falls back to default). */
export function getThemeCSS(themeName) {
  return (THEMES[themeName] || THEMES.default).css;
}

/** Get the Google Font family name for a theme. */
export function getThemeFont(themeName) {
  return (THEMES[themeName] || THEMES.default).font;
}
