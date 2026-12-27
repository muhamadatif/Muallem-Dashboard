import { citiesByGovernorate, governoratesAr, governoratesEn } from "./governorates";

export type Lang = "ar" | "en";
export type Option = { key: string; ar: string; en: string; aliases?: string[] };
export type SelectOption = { value: string; label: string };

export const STAGES: Option[] = [
  { key: "nursery", ar: "حضانة", en: "Nursery" },
  { key: "primary", ar: "ابتدائي", en: "Primary" },
  { key: "prep", ar: "إعدادي", en: "Prep" },
  { key: "secondary", ar: "ثانوي", en: "Secondary" },
  { key: "college", ar: "كلية", en: "College" },
];

export const AVAILABILITY: Option[] = [
  { key: "immediate", ar: "على طول", en: "Immediately", aliases: ["Immediate"] },
  { key: "one-month", ar: "خلال شهر", en: "Within 1 month" },
  { key: "three-months", ar: "خلال 3 شهور", en: "Within 3 months" },
];

export const SCHOOL_TYPES: Option[] = [
  { key: "international", ar: "دولية", en: "International School", aliases: ["مدرسة دولية", "International", "International School"] },
  { key: "language", ar: "لغات", en: "Language School", aliases: ["مدرسة لغات", "Language", "Language School"] },
  { key: "private", ar: "خاصة", en: "Private School", aliases: ["مدرسة خاصة", "Private", "Private School"] },
  { key: "nursery", ar: "حضانة", en: "Nursery", aliases: ["Preschool", "Nursery School"] },
  { key: "college", ar: "كلية", en: "College" },
  { key: "public", ar: "مدرسة حكومية", en: "Public School" },
  { key: "other", ar: "أخرى", en: "Other" },
];

const OTHER_CITY = ["أخرى", "Other"];

export const optionAliases = (list: Option[], key: string): string[] => {
  const option = list.find((o) => o.key === key);
  return option ? [option.ar, option.en, ...(option.aliases ?? [])] : [];
};

export const stageKeyOf = (value: string): string | null =>
  STAGES.find((o) => optionAliases(STAGES, o.key).includes(value))?.key ?? null;

export const locationAliases = (value: string): string[] => {
  const ai = governoratesAr.indexOf(value);
  if (ai >= 0) return [value, governoratesEn[ai]];
  const ei = governoratesEn.indexOf(value);
  if (ei >= 0) return [governoratesAr[ei], value];
  if (OTHER_CITY.includes(value)) return OTHER_CITY;
  for (const cities of Object.values(citiesByGovernorate)) {
    const city = cities.find((c) => c.ar === value || c.en === value);
    if (city) return [city.ar, city.en];
  }
  return [value];
};

export const optionEnglish = (list: Option[], key: string): string =>
  list.find((o) => o.key === key)?.en ?? key;

export const optionKey = (list: Option[], value: string): string =>
  list.find((o) => o.key === value || o.ar === value || o.en === value)?.key ?? value;

export const governorateLabel = (value: string): string => {
  const index = governoratesAr.indexOf(value);
  return index >= 0 ? governoratesEn[index] : value;
};

export const governorateOptions = (lang: Lang = "en"): SelectOption[] =>
  governoratesAr.map((ar, i) => ({ value: ar, label: lang === "ar" ? ar : governoratesEn[i] }));

export const cityOptions = (governorateAr: string, lang: Lang = "en"): SelectOption[] => {
  const cities = citiesByGovernorate[governorateAr];
  if (!cities) return [];
  return [...cities, { ar: OTHER_CITY[0], en: OTHER_CITY[1] }].map((c) => ({
    value: c.ar,
    label: lang === "ar" ? c.ar : c.en,
  }));
};

const toOptions = (list: Option[], lang: Lang): SelectOption[] =>
  list.map((o) => ({ value: o.key, label: lang === "ar" ? o.ar : o.en }));

export const stageOptions = (lang: Lang = "en") => toOptions(STAGES, lang);
export const availabilityOptions = (lang: Lang = "en") => toOptions(AVAILABILITY, lang);
export const schoolTypeOptions = (lang: Lang = "en") => toOptions(SCHOOL_TYPES, lang);
