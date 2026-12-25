import api, { compactParams } from "@/lib/http/client";
import type { TeacherFilters, TeacherRecord } from "../types";
import type { TeacherCreatePayload } from "../schemas/teacher-create.schema";

export const fetchTeachers = async (filters: TeacherFilters): Promise<TeacherRecord[]> => {
  const res = await api.get<TeacherRecord[]>("/api/teachers", { params: compactParams(filters) });
  return res.data;
};

export const fetchTeacher = async (id: string): Promise<TeacherRecord> => {
  const res = await api.get<TeacherRecord>(`/api/teachers/${id}`);
  return res.data;
};

export const createTeacher = async (payload: TeacherCreatePayload) => {
  const res = await api.post("/api/teachers", payload);
  return res.data;
};

export const updateTeacher = async (id: string, payload: TeacherCreatePayload) => {
  const res = await api.put(`/api/teachers/${id}`, payload);
  return res.data;
};

export const deleteTeacher = async (id: string) => {
  const res = await api.delete(`/api/teachers/${id}`);
  return res.data;
};

export const setTeacherVerified = async (payload: { id: string; verified: boolean }) => {
  const res = await api.patch("/api/teachers", payload);
  return res.data;
};
