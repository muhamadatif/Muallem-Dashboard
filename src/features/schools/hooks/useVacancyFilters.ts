"use client";

import { useMemo } from "react";
import { useFilterState } from "@/hooks/useFilterState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { VacancyFilters } from "../types";

const EMPTY_FILTERS: VacancyFilters = {
  governorate: "",
  district: "",
  stage: "",
  subject: "",
  schoolType: "",
  status: "",
  q: "",
  applicantType: "",
};

export const useVacancyFilters = () => {
  const state = useFilterState<VacancyFilters>(EMPTY_FILTERS);
  const debouncedQ = useDebouncedValue(state.filters.q);
  const query = useMemo(() => ({ ...state.filters, q: debouncedQ }), [state.filters, debouncedQ]);
  return { ...state, query };
};
