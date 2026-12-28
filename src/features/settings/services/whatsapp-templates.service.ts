import api from "@/lib/http/client";
import type { StoredWhatsAppTemplate, WhatsAppTemplateInput } from "@/lib/whatsapp-templates";

export const fetchWhatsAppTemplates = async (): Promise<StoredWhatsAppTemplate[]> => {
  const res = await api.get<StoredWhatsAppTemplate[]>("/api/whatsapp-templates");
  return res.data;
};

export const saveWhatsAppTemplates = async (templates: WhatsAppTemplateInput[]): Promise<StoredWhatsAppTemplate[]> => {
  const res = await api.put<StoredWhatsAppTemplate[]>("/api/whatsapp-templates", { templates });
  return res.data;
};

export const resetWhatsAppTemplates = async (): Promise<StoredWhatsAppTemplate[]> => {
  const res = await api.post<StoredWhatsAppTemplate[]>("/api/whatsapp-templates/reset");
  return res.data;
};
