import api from "@/lib/http/client";
import type { MatchStatus } from "../types";

export const createMatch = async (payload: { teacherId: string; vacancyId: string }) => {
  const res = await api.post("/api/matches", payload);
  return res.data;
};

export const updateMatchStatus = async (payload: { id: string; status: MatchStatus }) => {
  const res = await api.patch("/api/matches", payload);
  return res.data;
};
