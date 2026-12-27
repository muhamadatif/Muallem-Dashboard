import { locationAliases, stageKeyOf } from "@/lib/options";
import { decodeSubjects } from "@/lib/subjects";
import { decodeStages } from "@/lib/stages";

type SalaryRange = { salaryMin: number | null; salaryMax: number | null };

export type TeacherProfile = SalaryRange & {
  subjects: string;
  educationStage: string;
  city: string;
  district: string | null;
};

export type VacancyProfile = SalaryRange & {
  subject: string;
  educationStage: string;
  school: { city: string; district: string | null };
};

export const MIN_MATCH_SCORE = 50;

const splitSubjects = (value: string) =>
  value.split(/[,،]/).map((s) => s.trim().toLowerCase()).filter(Boolean);

export const subjectMatches = (teacherSubjects: string, vacancySubject: string) => {
  const teacherKeys = decodeSubjects(teacherSubjects);
  const vacancyKeys = decodeSubjects(vacancySubject);
  if (teacherKeys.length > 0 && vacancyKeys.length > 0) {
    return teacherKeys.some((key) => vacancyKeys.includes(key));
  }
  const subject = vacancySubject.trim().toLowerCase();
  if (!subject) return false;
  return splitSubjects(teacherSubjects).some((s) => subject.includes(s) || s.includes(subject));
};

const sameLocation = (a: string | null, b: string | null) => {
  if (!a || !b) return false;
  const bAliases = locationAliases(b);
  return locationAliases(a).some((alias) => bAliases.includes(alias));
};

const hasSalary = (range: SalaryRange) => range.salaryMin !== null || range.salaryMax !== null;

const salaryOverlaps = (a: SalaryRange, b: SalaryRange) =>
  hasSalary(a) &&
  hasSalary(b) &&
  (a.salaryMin ?? 0) <= (b.salaryMax ?? Infinity) &&
  (b.salaryMin ?? 0) <= (a.salaryMax ?? Infinity);

export const scoreMatch = (teacher: TeacherProfile, vacancy: VacancyProfile): number => {
  const stage = stageKeyOf(teacher.educationStage);
  const vacancyStages = decodeStages(vacancy.educationStage);
  let score = 0;
  if (stage && (vacancyStages.includes("all") || vacancyStages.includes(stage))) score += 35;
  if (subjectMatches(teacher.subjects, vacancy.subject)) score += 35;
  if (sameLocation(teacher.city, vacancy.school.city)) score += 15;
  if (sameLocation(teacher.district, vacancy.school.district)) score += 10;
  if (salaryOverlaps(teacher, vacancy)) score += 5;
  return score;
};
