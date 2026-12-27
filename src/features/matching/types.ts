export const MATCH_STATUSES = ["Applied", "Proposed", "Introduced", "TeacherAccepted", "Paid", "Hired", "Declined"] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export type MatchSummary = {
  id: string;
  status: MatchStatus;
  score: number;
  label: string;
  sublabel: string;
  stage: string;
  vacancyId: string;
  city: string;
  district: string | null;
  createdAt: string;
};

export type MatchCandidate = {
  id: string;
  score: number;
  label: string;
  sublabel: string;
  stage?: string;
  city?: string;
  district?: string | null;
};

export type MatchRecord = {
  id: string;
  status: MatchStatus;
  score: number;
  fee: number | null;
  hiredAt: string | null;
  reviewToken: string | null;
  createdAt: string;
  teacher: { id: string; fullName: string; phone: string; cvUrl: string | null; subjects: string; educationStage: string; yearsExperience: number };
  vacancy: { id: string; subject: string; educationStage: string; location: string };
  school: { id: string; name: string; city: string; district: string | null };
};

export type VacancyMatchTeacher = {
  id: string;
  fullName: string;
  phone: string;
  subjects: string;
  educationStage: string;
  yearsExperience: number;
  cvUrl: string | null;
  applied: boolean;
  matching: boolean;
  matchId: string | null;
  matchStatus: MatchStatus | null;
};
