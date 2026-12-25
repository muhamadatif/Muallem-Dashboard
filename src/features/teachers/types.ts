import type { MatchCandidate, MatchSummary } from "@/features/matching/types";

export type TeacherFilters = {
  governorate: string;
  district: string;
  stage: string;
  subject: string;
  availability: string;
  verified: string;
  q: string;
};

export type TeacherRecord = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  subjects: string;
  educationStage: string;
  city: string;
  district: string | null;
  yearsExperience: number;
  salaryMin: number | null;
  salaryMax: number | null;
  availability: string;
  cvUrl: string | null;
  verified: boolean;
  createdAt: string;
  matches: MatchSummary[];
  suggestions: MatchCandidate[];
};
