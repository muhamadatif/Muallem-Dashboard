"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchReports } from "../services/reports.service";

export const useReports = () =>
  useQuery({
    queryKey: ["reports"],
    queryFn: fetchReports,
  });
