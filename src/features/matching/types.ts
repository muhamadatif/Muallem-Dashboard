export const MATCH_STATUSES = ["Proposed", "Introduced", "Hired", "Declined"] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export type MatchSummary = {
  id: string;
  status: MatchStatus;
  score: number;
  label: string;
  sublabel: string;
};

export type MatchCandidate = {
  id: string;
  score: number;
  label: string;
  sublabel: string;
};
