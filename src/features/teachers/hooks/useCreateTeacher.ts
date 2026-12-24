"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTeacher } from "../services/teachers.service";

export const useCreateTeacher = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
