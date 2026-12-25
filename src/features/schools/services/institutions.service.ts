import api from "@/lib/http/client";
import type { InstitutionRecord } from "../server/institutions.queries";

export const fetchInstitutions = async (): Promise<InstitutionRecord[]> => {
  const res = await api.get<InstitutionRecord[]>("/api/institutions");
  return res.data;
};

export const fetchInstitution = async (id: string): Promise<InstitutionRecord> => {
  const res = await api.get<InstitutionRecord>(`/api/institutions/${id}`);
  return res.data;
};
