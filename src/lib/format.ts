import { AVAILABILITY, locationAliases, optionAliases, SCHOOL_TYPES, STAGES, type Lang } from "./options";

export const availabilityLabel = (value: string, lang: Lang = "en") => {
  const option = AVAILABILITY.find((o) => optionAliases(AVAILABILITY, o.key).includes(value));
  return option ? (lang === "ar" ? option.ar : option.en) : value;
};

export const localName = (value: string, lang: Lang = "en") => {
  const aliases = locationAliases(value);
  return lang === "ar" ? aliases[0] ?? value : aliases[1] ?? value;
};

export const placeLabel = (city: string, district: string | null, lang: Lang = "en") =>
  [localName(city, lang), district ? localName(district, lang) : null].filter(Boolean).join(" · ");

export const stageLabel = (value: string, lang: Lang = "en") => {
  const option = STAGES.find((o) => optionAliases(STAGES, o.key).includes(value));
  return option ? (lang === "ar" ? option.ar : option.en) : value;
};

export const schoolTypeLabel = (value: string, lang: Lang = "en") => {
  const option = SCHOOL_TYPES.find((o) => optionAliases(SCHOOL_TYPES, o.key).includes(value));
  return option ? (lang === "ar" ? option.ar : option.en) : value;
};

export const formatSalary = (min: number | null, max: number | null, lang: Lang = "en") => {
  const locale = lang === "ar" ? "ar-EG" : "en-US";
  const fmt = (n: number) => n.toLocaleString(locale);
  const unit = lang === "ar" ? "جنيه" : "EGP";
  const none = lang === "ar" ? "غير محدد" : "Not specified";
  if (min === null && max === null) return none;
  if (min !== null && max !== null) return `${fmt(min)} – ${fmt(max)} ${unit}`;
  return `${fmt((min ?? max) as number)} ${unit}`;
};

export const formatDate = (iso: string, lang: Lang = "en") =>
  new Date(iso).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
