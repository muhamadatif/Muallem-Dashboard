"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setVacancyStatus } from "../services/vacancies.service";

export const useToggleVacancyStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setVacancyStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vacancies"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
