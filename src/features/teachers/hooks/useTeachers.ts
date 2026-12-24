"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchTeachers } from "../services/teachers.service";
import type { TeacherFilters } from "../types";

export const useTeachers = (filters: TeacherFilters) =>
  useQuery({
    queryKey: ["teachers", filters],
    queryFn: () => fetchTeachers(filters),
    placeholderData: keepPreviousData,
  });
