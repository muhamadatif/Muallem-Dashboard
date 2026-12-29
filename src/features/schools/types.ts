import type { MatchCandidate, MatchSummary } from "@/features/matching/types";

export type VacancyFilters = {
  governorate: string;
  district: string;
  stage: string;
  subject: string;
  schoolType: string;
  status: string;
  q: string;
  applicantType: string;
};

export type VacancyRecord = {
  id: string;
  subject: string;
  level: string | null;  educationStage: string;
  location: string;
  description: string | null;
  requirements: string | null;
  workingHours: string | null;
  startDate: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  status: string;
  createdAt: string;
  school: {
    id: string;
    name: string;
    type: string;
    applicantType?: string;
    city: string;
    district: string | null;
    contactPerson: string | null;
    phone: string | null;
    email: string | null;
    freeHireUsed: boolean;
    freeHireDate: string | null;
  };
  matches: MatchSummary[];
  suggestions: MatchCandidate[];
};
