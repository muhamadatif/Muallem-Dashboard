"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateVacancyRequest, deleteVacancyRequest } from "../services/vacancies.service";

export const useUpdateSchoolRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateVacancyRequest(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["vacancies"] }); qc.invalidateQueries({ queryKey: ["overview"] }); },
  });
};

export const useDeleteSchoolRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteVacancyRequest(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["vacancies"] }); qc.invalidateQueries({ queryKey: ["overview"] }); },
  });
};
