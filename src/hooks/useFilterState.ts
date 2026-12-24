"use client";

import { useCallback, useState } from "react";

export const useFilterState = <T extends Record<string, string>>(initial: T) => {
  const [filters, setFilters] = useState<T>(initial);

  const update = useCallback((patch: Partial<T>) => {
    setFilters((current) => ({ ...current, ...patch }));
  }, []);

  const reset = useCallback(() => setFilters(initial), [initial]);

  const activeCount = Object.values(filters).filter(Boolean).length;

  return { filters, update, reset, activeCount };
};
