"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createInstitution } from "../services/institutions.service";

export const useCreateInstitution = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof createInstitution>[0]) => createInstitution(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["institutions"] }),
  });
};
