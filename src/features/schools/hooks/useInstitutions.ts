"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchInstitutions, fetchInstitution } from "../services/institutions.service";

export const useInstitutions = () =>
  useQuery({ queryKey: ["institutions"], queryFn: fetchInstitutions });

export const useInstitution = (id: string) =>
  useQuery({ queryKey: ["institution", id], queryFn: () => fetchInstitution(id), enabled: !!id });
