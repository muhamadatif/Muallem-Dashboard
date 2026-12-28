"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { StoredWhatsAppTemplate, WhatsAppTemplateInput } from "@/lib/whatsapp-templates";
import { fetchWhatsAppTemplates, resetWhatsAppTemplates, saveWhatsAppTemplates } from "../services/whatsapp-templates.service";

export const WHATSAPP_TEMPLATES_KEY = ["whatsapp-templates"];

export function useWhatsAppTemplates() {
  return useQuery({ queryKey: WHATSAPP_TEMPLATES_KEY, queryFn: fetchWhatsAppTemplates, staleTime: 0 });
}

export function useSaveWhatsAppTemplates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (templates: WhatsAppTemplateInput[]) => saveWhatsAppTemplates(templates),
    onSuccess: (data: StoredWhatsAppTemplate[]) => qc.setQueryData(WHATSAPP_TEMPLATES_KEY, data),
  });
}

export function useResetWhatsAppTemplates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => resetWhatsAppTemplates(),
    onSuccess: (data: StoredWhatsAppTemplate[]) => qc.setQueryData(WHATSAPP_TEMPLATES_KEY, data),
  });
}
