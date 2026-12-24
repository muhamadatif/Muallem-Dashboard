export type Count = { label: string; count: number };

export type DailySubmission = { date: string; teachers: number; vacancies: number };

export type ReportsData = {
  kpis: {
    teachers: number;
    verifiedTeachers: number;
    schools: number;
    openVacancies: number;
    matches: number;
    hired: number;
  };
  byGovernorate: Count[];
  byStage: Count[];
  topSubjects: Count[];
  matchesByStatus: Count[];
  submissionsByDay: DailySubmission[];
};
