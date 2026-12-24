"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchVacancyMatches, recommendMatch } from "../services/matches.service";

export const useVacancyMatches = (vacancyId: string | null) =>
  useQuery({
    queryKey: ["vacancy-matches", vacancyId],
    queryFn: () => fetchVacancyMatches(vacancyId as string),
    enabled: !!vacancyId,
  });

export const useRecommendMatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: recommendMatch,
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["vacancy-matches", vars.vacancyId] });
      qc.invalidateQueries({ queryKey: ["vacancies"] });
      qc.invalidateQueries({ queryKey: ["teachers"] });
      qc.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
