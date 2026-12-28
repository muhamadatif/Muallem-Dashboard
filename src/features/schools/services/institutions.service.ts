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

export const deleteInstitution = async (id: string): Promise<{ ok: true } | { ok: false; hasRequests: true; requestCount: number }> => {
  const res = await api.delete(`/api/institutions/${id}`);
  return res.data;
};

export const updateInstitution = async (id: string, data: Partial<InstitutionRecord>): Promise<InstitutionRecord> => {
  const res = await api.put<InstitutionRecord>(`/api/institutions/${id}`, data);
  return res.data;
};

export const createInstitution = async (data: Partial<InstitutionRecord>): Promise<InstitutionRecord> => {
  const res = await api.post<InstitutionRecord>("/api/institutions", data);
  return res.data;
};
