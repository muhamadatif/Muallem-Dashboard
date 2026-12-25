"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createMatch, deleteMatch, updateMatchStatus } from "../services/matches.service";

const MATCH_DEPENDENT_KEYS = ["teachers", "vacancies", "overview", "reports"] as const;

export const useCreateMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMatch,
    onSuccess: () => {
      MATCH_DEPENDENT_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
    },
  });
};

export const useUpdateMatchStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMatchStatus,
    onSuccess: () => {
      MATCH_DEPENDENT_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
      queryClient.invalidateQueries({ queryKey: ["matches"] });
    },
  });
};

export const useDeleteMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMatch,
    onSuccess: () => {
      MATCH_DEPENDENT_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
      queryClient.invalidateQueries({ queryKey: ["matches"] });
    },
  });
};
