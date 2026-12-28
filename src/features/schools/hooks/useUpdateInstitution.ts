"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateInstitution } from "../services/institutions.service";

export const useUpdateInstitution = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateInstitution>[1] }) => updateInstitution(id, data),
    onSuccess: (data) => {
      qc.setQueryData(["institution", data.id], data);
      qc.invalidateQueries({ queryKey: ["institutions"] });
    },
  });
};
