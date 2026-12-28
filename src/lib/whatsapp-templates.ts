import { localName, stageLabel } from "@/lib/format";
import { optionAliases, STAGES } from "@/lib/options";
import { decodeSubjects, subjectLabel } from "@/lib/subjects";
import { decodeStages, stageOptionLabel } from "@/lib/stages";

export type TemplateLang = "ar" | "en";

export type WhatsAppTemplate = {
  id: string;
  label_ar: string;
  label_en: string;
  body_ar: string;
  body_en: string;
  /** Optional alternate body when required placeholders (e.g. count) are unavailable. */
  fallback_ar?: string;
  fallback_en?: string;
  /** Placeholder keys that select fallback_* when empty/zero instead of using the primary body. */
  requires?: string[];
};

export type WhatsAppPlaceholderValues = Record<string, string | number | null | undefined>;

export const TEACHER_WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: "welcome",
    label_ar: "ترحيب",
    label_en: "Welcome",
    body_ar: "أهلاً أستاذ {teacher_name}، أنا {sender_name} من {school_name}. شفنا ملفك على مُعلِّم وحابين نتكلم معاك.",
    body_en: "Hi {teacher_name}, I'm {sender_name} from {school_name}. We saw your profile on Muallem and would love to chat.",
  },
  {
    id: "nominate",
    label_ar: "ترشيح لوظيفة",
    label_en: "Nominate",
    body_ar: "عندنا وظيفة {subject} لـ{stage} في {area}، تحب أرشحك ليها؟",
    body_en: "We have an opening for {subject} for {stage} in {area}. Would you like me to nominate you?",
  },
  {
    id: "cv",
    label_ar: "طلب السيرة الذاتية",
    label_en: "CV",
    body_ar: "ممكن تبعتلنا السيرة الذاتية PDF؟",
    body_en: "Could you send us your CV as a PDF?",
  },
  {
    id: "interview",
    label_ar: "مقابلة أونلاين",
    label_en: "Interview",
    body_ar: "نحدد مقابلة قصيرة أونلاين، إيه الأوقات المناسبة ليك؟",
    body_en: "Can we set up a short online interview? What times suit you?",
  },
  {
    id: "questions",
    label_ar: "البدء والراتب",
    label_en: "Questions",
    body_ar: "محتاج أعرف حاجتين: متاح تبدأ إمتى، والراتب المتوقع.",
    body_en: "Quick question: when can you start, and what's your expected salary?",
  },
  {
    id: "follow-up",
    label_ar: "متابعة",
    label_en: "Follow-up",
    body_ar: "بتابع معاك بخصوص {vacancy_title}، في أي مستجدات من ناحيتك؟",
    body_en: "Following up with you about {vacancy_title}. Any updates on your side?",
  },
];

export const SCHOOL_WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: "welcome",
    label_ar: "ترحيب",
    label_en: "Welcome",
    body_ar: "أهلاً، أنا {sender_name} من مُعلِّم.",
    body_en: "Hello, this is {sender_name} from Muallem.",
  },
  {
    id: "chase",
    label_ar: "متابعة الإعلان",
    label_en: "Chase",
    body_ar: "إعلان وظيفة {subject} لسه مفتوح؟ عندنا مدرسين مناسبين ليه.",
    body_en: "Is the {subject} job ad still open? We have suitable teachers for it.",
  },
  {
    id: "propose",
    label_ar: "اقتراح مدرسين",
    label_en: "Propose",
    body_ar: "عندنا {count} مدرسين لمادة {subject} في {area}، تحب أبعتلك ملفاتهم؟",
    body_en: "We have {count} teachers for {subject} in {area}. Would you like me to send you their profiles?",
    fallback_ar: "عندنا مدرسين لمادة {subject} في {area}، تحب أبعتلك ملفاتهم؟",
    fallback_en: "We have teachers for {subject} in {area}. Would you like me to send you their profiles?",
    requires: ["count"],
  },
  {
    id: "confirm",
    label_ar: "تأكيد بيانات المدرسة",
    label_en: "Confirm",
    body_ar: "محتاجين نتأكد من بيانات المدرسة عشان الإعلان يظهر صح.",
    body_en: "We need to confirm the school details so the job ad shows correctly.",
  },
];

const PLACEHOLDER_RE = /\{([a-z_]+)\}/g;

/** Prepositions that bind directly to a placeholder; their whole phrase drops when the value is empty. */
const PREP_SPLIT_RE =
  /(?:^|[\s،,.؟?!—])(?:بخصوص|لمادة|في|من|إلى|عن|على|لـ|بـ|from|for|in|to|of|at|about|with)[ \t]*(?=\{)/gi;

const CLAUSE_RE = /[^،,.؟?!;—\n]+[،,.؟?!;—\n]*/g;
const CLAUSE_PARTS_RE = /^([^،,.؟?!;—\n]*)([،,.؟?!;—\n]*)$/;

const EMPTY_STRINGS = new Set(["", "غير محدد", "not specified", "unspecified", "—"]);

const cleanValue = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  const text = value.replace(/\s+/g, " ").trim();
  return EMPTY_STRINGS.has(text.toLowerCase()) ? "" : text;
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
 * Fill placeholders from record values. Prepositional phrases (من {x}، في {x}، لـ{x}، from {x}…)
 * drop as a unit when their placeholder is empty; bare placeholders drop in place. Clauses that
 * become empty drop together with their punctuation so no dangling preposition or "غير محدد" appears.
 */
export function resolveTemplateBody(body: string, values: WhatsAppPlaceholderValues): string {
  const normalized: Record<string, string> = {};
  for (const key of Object.keys(values)) {
    normalized[key] = isFilled(values[key]) ? cleanValue(values[key]) : "";
  }

  const clauses = body.match(CLAUSE_RE) ?? [];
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
        const missing = (chunk.text.match(PLACEHOLDER_RE) ?? []).some((token) => {
          const key = token.slice(1, -1);
          return normalized[key] === "";
        });
        if (missing) continue;
        kept.push(resolveChunk(chunk.text, normalized));
      } else {
        kept.push(resolveChunk(chunk.text, normalized));
      }
    }

    const text = kept
      .join(" ")
      .replace(/[ \t]+/g, " ")
      .replace(/[ \t]+([،,.؟?!;:])/g, "$1")
      .trim();
    if (!text) continue;
    out.push(delim === "—" ? `${text} —` : `${text}${delim}`);
  }
  return out.join(" ").replace(/\s+([،,.؟?!;:])/g, "$1").trim();
}

export function renderWhatsAppTemplate(
  template: WhatsAppTemplate,
  values: WhatsAppPlaceholderValues,
  lang: TemplateLang,
): string {
  const primary = lang === "ar" ? template.body_ar : template.body_en;
  const fallback = lang === "ar" ? template.fallback_ar : template.fallback_en;
  const missingRequired = (template.requires ?? []).some((key) => !isFilled(values[key]));
  const source = missingRequired && fallback ? fallback : primary;
  return resolveTemplateBody(source, values);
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
  const c = city ? localName(city.trim(), lang).trim() : "";
  const d = district ? localName(district.trim(), lang).trim() : "";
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
