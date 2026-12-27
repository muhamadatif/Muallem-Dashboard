import { locationAliases, stageKeyOf } from "@/lib/options";
import { decodeStages } from "@/lib/stages";
import { subjectMatches, type TeacherProfile, type VacancyProfile } from "./score";

type VacancyCriteria = VacancyProfile & { status: string };

const sameAliasGroup = (a: string | null | undefined, b: string | null | undefined) => {
  if (!a || !b) return false;
  const bAliases = locationAliases(b);
  return locationAliases(a).some((alias) => bAliases.includes(alias));
};

/**
 * Reverse of getVacancyMatches: same subject, same stage, same governorate OR
 * same district, and the vacancy is still open.
 */
export const isTeacherMatchingVacancy = (teacher: TeacherProfile, vacancy: VacancyCriteria): boolean => {
  if (vacancy.status !== "Open") return false;

  const stageKeys = decodeStages(vacancy.educationStage);
  const teacherStage = stageKeyOf(teacher.educationStage);
  const stageMatch =
    stageKeys.length === 0 ||
    stageKeys.includes("all") ||
    stageKeys.includes("unspecified") ||
    (teacherStage !== null && stageKeys.includes(teacherStage));

  const subjectMatch = subjectMatches(teacher.subjects, vacancy.subject);
  const locationMatch =
    sameAliasGroup(teacher.city, vacancy.school.city) ||
    sameAliasGroup(teacher.district, vacancy.school.district);

  return stageMatch && subjectMatch && locationMatch;
};
