import { localName, stageLabel } from "@/lib/format";
import { optionAliases, STAGES } from "@/lib/options";
import { decodeSubjects, subjectLabel } from "@/lib/subjects";
import { decodeStages, stageOptionLabel } from "@/lib/stages";

export type TemplateLang = "ar" | "en";
export type TemplateAudience = "teacher" | "school";

export type WhatsAppTemplate = {
  id: string;
  label_ar: string;
  label_en: string;
  body_ar: string;
  body_en: string;
  requires?: string[];
};

export type StoredWhatsAppTemplate = WhatsAppTemplate & {
  audience: TemplateAudience;
  sortOrder: number;
  isActive: boolean;
  updatedAt?: string | Date;
};

export type WhatsAppTemplateInput = WhatsAppTemplate & {
  audience: TemplateAudience;
  sortOrder?: number;
  isActive?: boolean;
};

export type WhatsAppPlaceholderValues = Record<string, string | number | null | undefined>;

/** Placeholders that have real record values on each audience's detail pages. */
export const ALLOWED_PLACEHOLDERS: Record<TemplateAudience, readonly string[]> = {
  teacher: ["teacher_name", "subject", "area", "stage", "school_name", "vacancy_title", "sender_name"],
  school: ["subject", "area", "stage", "vacancy_title", "count", "school_name", "sender_name"],
};

/** Test teacher record used for the live preview in the settings edit form. */
export const PREVIEW_VALUES: WhatsAppPlaceholderValues = {
  teacher_name: "صلاح إبراهيم عطية موسي",
  sender_name: "مُعلِّم",
  school_name: "Mansoura College British School",
  subject: "اللغة العربية",
  stage: "ابتدائي",
  area: "القاهرة - مدينة نصر",
  vacancy_title: "اللغة العربية - ابتدائي",
  count: 4,
};

export const PREVIEW_SCHOOL_VALUES: WhatsAppPlaceholderValues = {
  sender_name: "مُعلِّم",
  school_name: "Mansoura College British School",
  subject: "اللغة العربية",
  stage: "ابتدائي",
  area: "القاهرة - مدينة نصر",
  vacancy_title: "اللغة العربية - ابتدائي",
  count: 4,
};

export type TemplateValidationError = {
  field: "ar" | "en";
  reason: "unbalanced" | "unknown";
  placeholder?: string;
};

/** Reject unknown placeholders and unbalanced / nested [[ ]] blocks in both locales. */
export function validateWhatsAppTemplate(
  template: Pick<WhatsAppTemplate, "body_ar" | "body_en">,
  audience: TemplateAudience,
): TemplateValidationError | null {
  const allowed = new Set(ALLOWED_PLACEHOLDERS[audience]);
  for (const field of ["ar", "en"] as const) {
    const body = field === "ar" ? template.body_ar : template.body_en;
    let depth = 0;
    for (let i = 0; i < body.length; i++) {
      if (body.startsWith("[[", i)) {
        depth++;
        i++;
      } else if (body.startsWith("]]", i)) {
        depth--;
        if (depth < 0) return { field, reason: "unbalanced" };
        i++;
      }
    }
    if (depth !== 0) return { field, reason: "unbalanced" };
    for (const match of body.matchAll(/\{([^{}]*)\}/g)) {
      if (!allowed.has(match[1])) return { field, reason: "unknown", placeholder: match[1] };
    }
  }
  return null;
}

/** Built-in defaults (also used by "Restore defaults", first-run seeding and the SQL migration). */
export const DEFAULT_TEACHER_WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: "default-teacher-welcome",
    label_ar: "ترحيب",
    label_en: "Welcome",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. أنا من فريق مُعلِّم، وصلنا ملفك وشكرًا لثقتك فينا. هنراجعه بعناية ولو فيه وظيفة مناسبة ليك هنكلمك على نفس الرقم ده. بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. I'm from the Muallem team — we received your profile and thank you for trusting us. We'll review it carefully and contact you on this same number if a suitable job comes up. Wishing you a lovely day, God willing.",
  },
  {
    id: "default-teacher-nominate",
    label_ar: "ترشيح لوظيفة",
    label_en: "Job nomination",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. أنا من فريق مُعلِّم، عندنا وظيفة {subject} [[في {area}]] وحسّينا إنها تناسبك. تحب نرشحك ليها؟ بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. I'm from the Muallem team — we have a {subject} opening [[in {area}]] and we think it could be a great fit for you. Would you like us to nominate you? Wishing you a lovely day, God willing.",
  },
  {
    id: "default-teacher-cv",
    label_ar: "طلب السيرة الذاتية",
    label_en: "CV request",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. محتاجين منك خدمة صغيرة: السيرة الذاتية PDF عشان نكمّل ملفك ونرشحك للمدارس، وشكرًا لتعاونك. بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. Could you do us a small favour and send your CV as a PDF so we can complete your profile and nominate you to schools? Thanks for your cooperation. Wishing you a lovely day, God willing.",
  },
  {
    id: "default-teacher-interview",
    label_ar: "مقابلة أونلاين",
    label_en: "Online interview",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. حابين نتعرف عليك أكتر في مقابلة قصيرة أونلاين، إيه الأوقات اللي تناسبك؟ بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. We'd love to get to know you better in a short online interview — what times work best for you? Wishing you a lovely day, God willing.",
  },
  {
    id: "default-teacher-questions",
    label_ar: "البدء والراتب",
    label_en: "Start date & salary",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. سؤالين بس قبل الترشيح: تقدر تبدأ إمتى، والراتب المتوقع كام؟ شكرًا لتفهّمك. بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. Just two quick questions before nominating you: when can you start, and what salary are you expecting? Thanks for your understanding. Wishing you a lovely day, God willing.",
  },
  {
    id: "default-teacher-follow-up",
    label_ar: "متابعة",
    label_en: "Follow-up",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. بتابع معاك بخصوص {subject}، ولو محتاج أي حاجة أنا تحت أمرك. بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. Following up with you about {subject}, and if you need anything at all, I'm at your service. Wishing you a lovely day, God willing.",
  },
  {
    id: "default-teacher-receipt",
    label_ar: "تأكيد الاستلام",
    label_en: "Receipt confirmation",
    body_ar: "السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. وصلنا السيرة الذاتية والبيانات، شكرًا ليك على سرعة الرد. هنراجعها ونتابع معاك خطوة بخطوة، وهنوصل حضرتك بالمدرسة في أقرب وقت إن شاء الله. بنتمنالك يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, Mr. {teacher_name}, hope you're doing well. We received your CV and details, thank you for your prompt response. We'll review them and follow up with you step by step, and connect you with the school as soon as possible, God willing. Wishing you a lovely day, God willing.",
  },
];

export const DEFAULT_SCHOOL_WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: "default-school-welcome",
    label_ar: "ترحيب",
    label_en: "Welcome",
    body_ar: "السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، حساب المدرسة اتفعّل، وأي حاجة تحتاجوها في نشر وظيفة أو استيراد مدرسين إحنا تحت أمركم. بنتمنالكم يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, hope you're all doing well. I'm from the Muallem team — your school account is now active, and whenever you need help posting a job or importing teachers, we're at your service. Wishing you a lovely day, God willing.",
  },
  {
    id: "default-school-chase",
    label_ar: "متابعة إعلان",
    label_en: "Job follow-up",
    body_ar: "السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، حابين نتطمن: إعلان [[وظيفة {subject} ]]لسه مفتوح؟ عندنا مدرسين مناسبين ليه. بنتمنالكم يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, hope you're all doing well. I'm from the Muallem team — just checking in: is the job posting [[for {subject} ]]still open? We have suitable teachers for it. Wishing you a lovely day, God willing.",
    requires: ["subject"],
  },
  {
    id: "default-school-propose",
    label_ar: "ترشيح مرشحين",
    label_en: "Propose candidates",
    body_ar: "السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، عندنا [[{count} ]]مدرسين[[ لمادة {subject}]] [[في {area}]]، تحبوا نبعتلكم ملفاتهم؟ بنتمنالكم يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, hope you're all doing well. I'm from the Muallem team — we have [[{count} ]]teachers[[ for {subject}]] [[in {area}]], would you like us to send you their profiles? Wishing you a lovely day, God willing.",
  },
  {
    id: "default-school-match",
    label_ar: "مطابقة",
    label_en: "Match",
    body_ar: "السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، فيه مدرس مطابق لإعلان {vacancy_title}، تحبوا نبعتلكم ملفه؟ بنتمنالكم يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, hope you're all doing well. I'm from the Muallem team — we have a teacher who matches your {vacancy_title} posting, would you like us to send you their profile? Wishing you a lovely day, God willing.",
    requires: ["vacancy_title"],
  },
  {
    id: "default-school-confirm",
    label_ar: "تأكيد بيانات",
    label_en: "Confirm details",
    body_ar: "السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، محتاجين نتأكد من بيانات المدرسة عشان الإعلان يظهر صح، وشكرًا لتعاونكم. بنتمنالكم يوم سعيد بإذن الله.",
    body_en: "Peace be upon you, hope you're all doing well. I'm from the Muallem team — we need to verify the school details so the job posting appears correctly, and thank you for your cooperation. Wishing you a lovely day, God willing.",
  },
];

/** sort_order is 1-based per audience, matching the numbered lists in the spec. */
export const DEFAULT_WHATSAPP_TEMPLATES: StoredWhatsAppTemplate[] = [
  ...DEFAULT_TEACHER_WHATSAPP_TEMPLATES.map((tpl, i): StoredWhatsAppTemplate => ({
    ...tpl,
    audience: "teacher",
    sortOrder: i + 1,
    isActive: true,
  })),
  ...DEFAULT_SCHOOL_WHATSAPP_TEMPLATES.map((tpl, i): StoredWhatsAppTemplate => ({
    ...tpl,
    audience: "school",
    sortOrder: i + 1,
    isActive: true,
  })),
];

export const TEACHER_WHATSAPP_TEMPLATES = DEFAULT_TEACHER_WHATSAPP_TEMPLATES;
export const SCHOOL_WHATSAPP_TEMPLATES = DEFAULT_SCHOOL_WHATSAPP_TEMPLATES;

const PLACEHOLDER_RE = /\{([a-z_]+)\}/g;
const OPTIONAL_SPAN_RE = /\[\[([\s\S]*?)\]\]/g;

/** Words that bind directly to a placeholder; their whole phrase drops when the value is empty. */
const PREP_SPLIT_RE =
  /(?:^|[\s،,.؟?!—])(?:بخصوص|لمادة|لإعلان|لوظيفة|إعلان|وظيفة|في|من|إلى|عن|على|لـ|بـ|from|for|in|to|of|at|about|with|opening|job|vacancy)[ \t]*(?=\{)/gi;

const CLAUSE_RE = /[^،,.؟?!;—\n]+[،,.؟?!;—\n]*/g;
const CLAUSE_PARTS_RE = /^([^،,.؟?!;—\n]*)([،,.؟?!;—\n]*)$/;

const EMPTY_STRINGS = new Set(["", "غير محدد", "not specified", "unspecified", "—"]);

const UNSPECIFIED_SPAN_RE =
  /(?:^|[\s،,|/])(?:غير محدد|not specified|unspecified)(?:\s*[-–—]\s*)?|(?:\s*[-–—]\s*)?(?:غير محدد|not specified|unspecified)(?=$|[\s،,|/])/gi;

const cleanValue = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  const text = value.replace(/\s+/g, " ").trim();
  if (EMPTY_STRINGS.has(text.toLowerCase())) return "";
  return text
    .replace(UNSPECIFIED_SPAN_RE, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s،,.؟?!;:\-–—]+|[\s،,.؟?!;:\-–—]+$/g, "")
    .trim();
};

const isFilled = (value: string | number | null | undefined): boolean => {
  if (typeof value === "number") return Number.isFinite(value) && value > 0;
  return cleanValue(value) !== "";
};

type Chunk = { text: string; prepositional: boolean };

function splitPhraseChunks(clause: string): Chunk[] {
  const starts: number[] = [0];
  const flags: boolean[] = [false];
  PREP_SPLIT_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PREP_SPLIT_RE.exec(clause)) !== null) {
    if (match.index === 0) {
      flags[0] = true;
      continue;
    }
    starts.push(match.index);
    flags.push(true);
  }
  return starts.map((from, i) => ({
    text: clause.slice(from, i + 1 < starts.length ? starts[i + 1] : clause.length),
    prepositional: flags[i],
  }));
}

function resolveChunk(chunk: string, values: Record<string, string>): string {
  return chunk
    .replace(PLACEHOLDER_RE, (_all, key: string) => values[key] ?? "")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+([،,.؟?!;:])/g, "$1")
    .trim();
}

/**
 * Fill placeholders from record values.
 * - `[[...]]` marks an optional phrase: dropped entirely if any placeholder inside is empty, unwrapped otherwise.
 * - Prepositional/noun phrases (من {x}، في {x}، لـ{x}، بخصوص {x}، وظيفة {x}، from {x}…) drop as a unit when empty.
 * - Bare placeholders drop in place; clauses that become empty drop together with their punctuation.
 */
export function resolveTemplateBody(body: string, values: WhatsAppPlaceholderValues): string {
  const normalized: Record<string, string> = {};
  for (const key of Object.keys(values)) {
    normalized[key] = isFilled(values[key]) ? cleanValue(values[key]) : "";
  }

  const expanded = body.replace(OPTIONAL_SPAN_RE, (_all, inner: string) =>
    (inner.match(PLACEHOLDER_RE) ?? []).some((token) => normalized[token.slice(1, -1)] === "") ? "" : inner,
  );

  const clauses = expanded.match(CLAUSE_RE) ?? [];
  const out: string[] = [];
  for (const part of clauses) {
    const parts = CLAUSE_PARTS_RE.exec(part);
    if (!parts) continue;
    const rawClause = parts[1];
    const delim = parts[2];
    const chunks = splitPhraseChunks(rawClause);

    const kept: string[] = [];
    for (const chunk of chunks) {
      if (chunk.prepositional) {
        const missing = (chunk.text.match(PLACEHOLDER_RE) ?? []).some((token) => normalized[token.slice(1, -1)] === "");
        if (missing) continue;
      }
      kept.push(resolveChunk(chunk.text, normalized));
    }

    const text = kept
      .join(" ")
      .replace(/[ \t]+/g, " ")
      .replace(/[ \t]+([،,.؟?!;:])/g, "$1")
      .trim();
    if (!text || /^(عندنا|لدينا|we have)$/i.test(text.replace(/[،,.؟?!;:\s]+$/g, "").trim())) continue;
    out.push(delim === "—" ? `${text} —` : `${text}${delim}`);
  }
  return out
    .join(" ")
    .replace(/\s+([،,.؟?!;:])/g, "$1")
    .replace(/\s+—/g, " —")
    .trim();
}

export function renderWhatsAppTemplate(
  template: WhatsAppTemplate,
  values: WhatsAppPlaceholderValues,
  lang: TemplateLang,
): string {
  return resolveTemplateBody(lang === "ar" ? template.body_ar : template.body_en, values);
}

/** Clean, localized subject label (handles |key| tokens, custom: labels, and legacy aliases). */
export function subjectValue(raw: string | null | undefined, lang: TemplateLang): string {
  if (!raw || !raw.trim()) return "";
  const parts = decodeSubjects(raw)
    .filter((key) => key !== "other")
    .map((key) => subjectLabel(key, lang).trim())
    .filter(Boolean);
  return [...new Set(parts)].join(lang === "ar" ? "، " : ", ");
}

/** Localized stage label; "unspecified" / "غير محدد" resolves to empty so clauses drop. */
export function stageValue(raw: string | null | undefined, lang: TemplateLang): string {
  if (!raw || !raw.trim()) return "";
  const value = raw.trim();
  const decoded = decodeStages(value).filter((key) => key !== "unspecified");
  if (decoded.length) {
    return decoded.map((key) => stageOptionLabel(key, lang)).join(lang === "ar" ? "، " : ", ");
  }
  const lower = value.toLowerCase();
  const st = STAGES.find(
    (o) => o.key.toLowerCase() === lower || optionAliases(STAGES, o.key).some((a) => a.toLowerCase() === lower),
  );
  if (st) return lang === "ar" ? st.ar : st.en;
  return cleanValue(stageLabel(value, lang));
}

/** Localized area string ("Cairo - Nasr City" / "القاهرة - مدينة نصر"). */
export function areaValue(
  city: string | null | undefined,
  district: string | null | undefined,
  lang: TemplateLang,
): string {
  const c = city ? cleanValue(localName(city.trim(), lang)) : "";
  const d = district ? cleanValue(localName(district.trim(), lang)) : "";
  return [c, d].filter(Boolean).join(" - ");
}

/** Short human job title like "اللغة العربية - ابتدائي" for follow-up messages. */
export function jobTitleValue(
  subject: string | null | undefined,
  stage: string | null | undefined,
  lang: TemplateLang,
): string {
  return [subjectValue(subject, lang), stageValue(stage, lang)].filter(Boolean).join(" - ");
}
