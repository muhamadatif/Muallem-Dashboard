"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSchoolRequest } from "../services/vacancies.service";

export const useCreateSchoolRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSchoolRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vacancies"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
