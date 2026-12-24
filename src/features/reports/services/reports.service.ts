import api from "@/lib/http/client";
import type { ReportsData } from "../types";

export const fetchReports = async (): Promise<ReportsData> => {
  const res = await api.get<ReportsData>("/api/reports");
  return res.data;
};
