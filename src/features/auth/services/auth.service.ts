import api from "@/lib/http/client";
import type { LoginValues } from "../schemas/login.schema";

export const login = async (values: LoginValues) => {
  const res = await api.post("/api/auth/login", values);
  return res.data;
};

export const logout = async () => {
  const res = await api.post("/api/auth/logout");
  return res.data;
};
