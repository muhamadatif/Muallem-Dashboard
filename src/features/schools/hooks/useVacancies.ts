"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchVacancies } from "../services/vacancies.service";
import type { VacancyFilters } from "../types";

export const useVacancies = (filters: VacancyFilters) =>
  useQuery({
    queryKey: ["vacancies", filters],
    queryFn: () => fetchVacancies(filters),
    placeholderData: keepPreviousData,
  });
