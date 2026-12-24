export type OverviewStats = {
  teachers: number;
  unverifiedTeachers: number;
  schools: number;
  openVacancies: number;
  matches: number;
  hired: number;
  collectedPending: number;
};

export type RecentTeacher = {
  id: string;
  fullName: string;
  subjects: string;
  city: string;
  educationStage: string;
  verified: boolean;
  createdAt: string;
};

export type RecentVacancy = {
  id: string;
  subject: string;
  schoolName: string;
  city: string;
  status: string;
  createdAt: string;
};

export type OverviewData = {
  stats: OverviewStats;
  recentTeachers: RecentTeacher[];
  recentVacancies: RecentVacancy[];
};
