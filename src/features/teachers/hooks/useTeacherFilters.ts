"use client";

import { useMemo } from "react";
import { useFilterState } from "@/hooks/useFilterState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { TeacherFilters } from "../types";

const EMPTY_FILTERS: TeacherFilters = {
  governorate: "",
  district: "",
  stage: "",
  subject: "",
  availability: "",
  verified: "",
  q: "",
};

export const useTeacherFilters = () => {
  const state = useFilterState<TeacherFilters>(EMPTY_FILTERS);
  const debouncedQ = useDebouncedValue(state.filters.q);
  const query = useMemo(() => ({ ...state.filters, q: debouncedQ }), [state.filters, debouncedQ]);
  return { ...state, query };
};
