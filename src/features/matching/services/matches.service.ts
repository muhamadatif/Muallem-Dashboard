import api from "@/lib/http/client";
import type { MatchRecord, MatchStatus, VacancyMatchTeacher } from "../types";

export const createMatch = async (payload: { teacherId: string; vacancyId: string }) => {
  const res = await api.post("/api/matches", payload);
  return res.data;
};

export const updateMatchStatus = async (payload: { id: string; status?: MatchStatus; fee?: number }) => {
  const res = await api.patch("/api/matches", payload);
  return res.data;
};

export const deleteMatch = async (id: string) => {
  const res = await api.delete(`/api/matches?id=${encodeURIComponent(id)}`);
  return res.data;
};

export const fetchMatches = async (status?: string) => {
  const res = await api.get("/api/matches", { params: status ? { status } : {} });
  return res.data as MatchRecord[];
};

export const fetchVacancyMatches = async (vacancyId: string) => {
  const res = await api.get(`/api/matches?vacancyId=${encodeURIComponent(vacancyId)}`);
  return res.data as { applied: VacancyMatchTeacher[]; matching: VacancyMatchTeacher[] };
};

export const recommendMatch = async (payload: { teacherId: string; vacancyId: string }) => {
  const res = await api.post("/api/matches", { ...payload, status: "Proposed" });
  return res.data;
};
