import api from "@/lib/http/client";
import type { OverviewData } from "../types";

export const fetchOverview = async (): Promise<OverviewData> => {
  const res = await api.get<OverviewData>("/api/overview");
  return res.data;
};
