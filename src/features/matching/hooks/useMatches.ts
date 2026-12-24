"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchMatches } from "../services/matches.service";

export const useMatches = (status: string) =>
  useQuery({
    queryKey: ["matches", status],
    queryFn: () => fetchMatches(status || undefined),
  });
