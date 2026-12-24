import axios from "axios";

const api = axios.create({
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

export const compactParams = (params: Record<string, string>) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ""));

export default api;
