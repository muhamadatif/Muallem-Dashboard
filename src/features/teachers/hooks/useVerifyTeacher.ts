"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setTeacherVerified } from "../services/teachers.service";

export const useVerifyTeacher = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setTeacherVerified,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["teacher"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });
};
