import api, { compactParams } from "@/lib/http/client";
import type { VacancyFilters, VacancyRecord } from "../types";
import type { SchoolRequestPayload } from "../schemas/school-create.schema";

export const fetchVacancies = async (filters: VacancyFilters): Promise<VacancyRecord[]> => {
  const res = await api.get<VacancyRecord[]>("/api/vacancies", { params: compactParams(filters) });
  return res.data;
};

export const createSchoolRequest = async (payload: SchoolRequestPayload) => {
  const res = await api.post("/api/vacancies", payload);
  return res.data;
};

export const updateVacancyRequest = async (id: string, payload: SchoolRequestPayload) => {
  const res = await api.put(`/api/vacancies/${id}`, payload);
  return res.data;
};

export const deleteVacancyRequest = async (id: string) => {
  const res = await api.delete(`/api/vacancies/${id}`);
  return res.data;
};

export const setVacancyStatus = async (payload: { id: string; status: "Open" | "Closed" }) => {
  const res = await api.patch("/api/vacancies", payload);
  return res.data;
};
