// Terms are spelling variants, not related skills.
const catalog =
  "JavaScript|Java Script;TypeScript|Type Script;React|ReactJS|React.js;Next.js|NextJS;NestJS|Nest.js;Node.js|NodeJS;Express|Express.js|ExpressJS;Vue|Vue.js|VueJS;Angular;Svelte;Nuxt.js|NuxtJS;React Native;Flutter;Redux;Tailwind CSS|TailwindCSS|Tailwind;CSS|CSS3;HTML|HTML5;GraphQL;REST APIs|RESTful APIs|REST API|RESTful API|RESTful|REST;OpenAPI;Swagger;WebSockets|WebSocket;gRPC;JWT;OAuth|OAuth2|OAuth 2.0;RBAC|role based access control;Java;Spring Boot;Kotlin;Swift;C++;C#;.NET|dotnet;ASP.NET;Python;Django;FastAPI;Flask;PHP;Laravel;Ruby;Rust;Golang;SQL;PostgreSQL|Postgres;MySQL;SQL Server;MongoDB;Redis;Prisma;Hibernate;Elasticsearch;DynamoDB;Firebase;Supabase;Kafka;RabbitMQ;Docker;Kubernetes|K8s;Terraform;AWS|Amazon Web Services;Azure;GCP|Google Cloud Platform;Linux;Nginx;Git;GitHub;GitHub Actions;GitLab;Jenkins;CI/CD|CI CD|continuous integration and continuous delivery;Jest;Vitest;Cypress;Playwright;Postman;Unit testing|unit tests|اختبارات الوحدات;Integration testing|integration tests|اختبارات التكامل;Microservices|microservice;System design|تصميم الأنظمة;Data structures|هياكل البيانات;Algorithms|خوارزميات;Agile;Scrum;Jira;Figma;UX;UI;Stripe;E-commerce|ecommerce|التجارة الإلكترونية;SEO;Machine learning|تعلم الآلة;Deep learning|التعلم العميق;TensorFlow;PyTorch;Power BI;Tableau;Excel;Pandas;Data analysis|تحليل البيانات;Project management|إدارة المشاريع;Communication skills|مهارات التواصل;Leadership|القيادة;Problem solving|حل المشكلات;Customer service|خدمة العملاء;Sales|المبيعات;Digital marketing|التسويق الرقمي;Accounting|المحاسبة;English|الإنجليزية|اللغة الإنجليزية;Arabic|العربية|اللغة العربية".split(
    ";",
  );
export const norm = (s) =>
  String(s)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/[\u064b-\u065fـ]/g, "")
    .replace(/[\s‐‑–—-]+/g, " ")
    .trim();
function term(raw) {
  const [name, ...aliases] = raw.split("|");
  const parts = [name, ...aliases]
    .map((x) => norm(x).replace(/[.*+?^$()|{}[\]\\]/g, "\\$&"))
    .filter(Boolean);
  const re = new RegExp(
    "(?:^|[^\\p{L}\\p{N}_])(?:" + parts.join("|") + ")(?![\\p{L}\\p{N}_+#])",
    "u",
  );
  return { name, has: (s) => re.test(s) };
}
const terms = catalog.map(term);
export function match(text, job, custom = "", entries = [], excluded = []) {
  const ad = norm(job),
    cv = norm(text);
  const pool = terms.filter((x) => x.has(ad));
  for (const word of custom
    .split(/[,،;\n]/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 50)) {
    const item =
      terms.find((t) => norm(t.name) === norm(word)) ||
      term(word.slice(0, 70).replaceAll("|", " "));
    if (norm(item.name) && !pool.some((x) => norm(x.name) === norm(item.name)))
      pool.push(item);
  }
  const picked = pool.filter((x) => !excluded.includes(x.name));
  const found = picked.filter((x) => x.has(cv));
  const ranked = entries
    .map((e) => {
      const body = norm(e.text);
      return {
        ...e,
        keywords: found.filter((x) => x.has(body)).map((x) => x.name),
      };
    })
    .filter((e) => e.keywords.length)
    .sort((a, b) => b.keywords.length - a.keywords.length);
  return {
    found: found.map((x) => x.name),
    missing: picked.filter((x) => !found.includes(x)).map((x) => x.name),
    ignored: pool.filter((x) => excluded.includes(x.name)).map((x) => x.name),
    ranked,
    total: picked.length,
    score: picked.length
      ? Math.round((100 * found.length) / picked.length)
      : null,
  };
}
export function reversed(date) {
  const parts = date
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .split(/\s*[–—]\s*|\s+-\s+|\s+(?:to|إلى)\s+/i);
  function read(s, end) {
    const m = s
      .trim()
      .match(
        /^(?:(\d{1,2})\/|([a-z]{3})[a-z]*\s+)?((?:19|20)\d{2})(?:[-/](\d{1,2}))?$/i,
      );
    if (!m) return NaN;
    const month = m[2]
      ? [
          "jan",
          "feb",
          "mar",
          "apr",
          "may",
          "jun",
          "jul",
          "aug",
          "sep",
          "oct",
          "nov",
          "dec",
        ].indexOf(m[2].toLowerCase()) + 1
      : Number(m[1] || m[4] || (end ? 12 : 1));
    return month >= 1 && month <= 12 ? +m[3] * 12 + month : NaN;
  }
  return parts.length === 2 && read(parts[0], false) > read(parts[1], true);
}
export function invalidLink(link) {
  if (/^mailto:/i.test(link)) return !email.test(link.slice(7).split("?")[0]);
  if (/^tel:/i.test(link)) return !phone.test(link.slice(4));
  try {
    const u = new URL(link);
    return (
      !["https:", "http:"].includes(u.protocol) || !u.hostname.includes(".")
    );
  } catch {
    return true;
  }
}
const email = /[^\s@]+@[^\s@]+\.[^\s@.]{2,}/u;
const phone = /(?:\+?[\d٠-٩][\s().-]*){8,15}/u;
const duplicates = (a) => [
  ...new Set(a.filter((s, i) => s && a.indexOf(s) !== i)),
];
export function audit(data, t) {
  const {
    name,
    contacts,
    links,
    headings,
    entries,
    lines,
    skills,
    overflow,
    table,
    font,
  } = data;
  const checks = [];
  function check(label, ok, tip, examples = []) {
    checks.push({ label, ok, tip, examples });
  }
  check(
    t("Name", "الاسم"),
    !!name.trim(),
    t(
      "Fill in your name in Personal information.",
      "أضف اسمك في البيانات الشخصية.",
    ),
  );
  check(
    t("Email", "البريد الإلكتروني"),
    email.test(contacts),
    t(
      "Include a visible email with a domain.",
      "أظهر بريدًا إلكترونيًا كاملًا في بيانات التواصل.",
    ),
  );
  check(
    t("Phone", "رقم الهاتف"),
    phone.test(contacts.replace(/\S+@\S+/g, "")),
    t(
      "Include a phone number with country code.",
      "أضف رقم هاتف مع كود الدولة.",
    ),
  );
  const broken = links.filter(invalidLink);
  check(
    t("Link format", "صيغة الروابط"),
    !broken.length,
    t(
      "Check these addresses. Availability is not tested.",
      "راجع صيغة العناوين. لم يتم اختبار فتح المواقع.",
    ),
    broken,
  );
  check(
    t("Experience or projects", "الخبرة أو المشاريع"),
    headings.some((h) =>
      /experience|employment|work history|projects?|خبر|مشاريع|مشروعات|تجارب/i.test(
        h,
      ),
    ),
    t(
      "Use a clear Experience or Projects heading.",
      "استخدم عنوانًا واضحًا للخبرات أو المشاريع.",
    ),
  );
  check(
    t("Skills section", "قسم المهارات"),
    headings.some((h) =>
      /skills|technologies|competencies|مهارات|تقنيات/i.test(h),
    ),
    t(
      "Group relevant skills under a clear heading.",
      "اجمع المهارات المرتبطة بالوظيفة تحت عنوان واضح.",
    ),
  );
  const repeated = duplicates(skills.map(norm));
  check(
    t("Repeated skills", "تكرار المهارات"),
    !repeated.length,
    t(
      "List each skill once in Skills.",
      "اذكر كل مهارة مرة واحدة في قسم المهارات.",
    ),
    repeated,
  );
  const dates = entries
    .filter((x) => reversed(x.date))
    .map((x) => x.name + " · " + x.date);
  check(
    t("Date order", "ترتيب التواريخ"),
    !dates.length,
    t("The end appears earlier than the start.", "تاريخ النهاية يسبق البداية."),
    dates,
  );
  const long = lines.filter((x) => x.split(/\s+/).length > 45);
  check(
    t("Paragraph length", "طول الفقرات"),
    !long.length,
    t(
      "Split passages longer than 45 words into shorter points.",
      "قسّم الفقرات الأطول من ٤٥ كلمة لنقاط قصيرة.",
    ),
    long,
  );
  const vague = lines.filter((x) =>
    /\b(?:hard[- ]working|team player|results[- ]driven|responsible for various|highly motivated|go.getter)\b|أعمل تحت ضغط|شغوف بالعمل/i.test(
      x,
    ),
  );
  check(
    t("Specific language", "وضوح الصياغة"),
    !vague.length,
    t(
      "Replace generic claims with a task and its outcome.",
      "استبدل الوصف العام بمثال على ما نفّذته ونتيجته.",
    ),
    vague,
  );
  check(
    t("Page layout", "تخطيط الصفحات"),
    !overflow.length && !table,
    t(
      "Simplify tables or split oversized content.",
      "بسّط الجداول أو قسّم المحتوى الأكبر من الصفحة.",
    ),
    overflow.map((x) => t("Page ", "صفحة ") + x),
  );
  check(
    t("Text size", "حجم الخط"),
    font >= 12,
    t(
      "Try a body size of at least 12 px for readability.",
      "جرّب حجم خط ١٢ بكسل أو أكبر لتسهيل القراءة.",
    ),
  );
  return checks;
}
