import type { StoredWhatsAppTemplate, WhatsAppTemplateInput } from "@/lib/whatsapp-templates";
import { DEFAULT_WHATSAPP_TEMPLATES } from "@/lib/whatsapp-templates";
import prisma from "@/lib/prisma";

type Row = {
  id: string;
  audience: string;
  sortOrder: number;
  labelAr: string;
  labelEn: string;
  bodyAr: string;
  bodyEn: string;
  isActive: boolean;
  requires: string[];
  updatedAt: Date;
};

function toTemplate(row: Row): StoredWhatsAppTemplate {
  return {
    id: row.id,
    audience: row.audience === "school" ? "school" : "teacher",
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    requires: row.requires ?? [],
    updatedAt: row.updatedAt,
    label_ar: row.labelAr,
    label_en: row.labelEn,
    body_ar: row.bodyAr,
    body_en: row.bodyEn,
  };
}

function orderByAudience(items: StoredWhatsAppTemplate[]): StoredWhatsAppTemplate[] {
  return [...items].sort((a, b) =>
    a.audience === b.audience ? a.sortOrder - b.sortOrder : a.audience === "teacher" ? -1 : 1,
  );
}

async function replaceAll(items: StoredWhatsAppTemplate[]): Promise<StoredWhatsAppTemplate[]> {
  const sorted = orderByAudience(items);
  const teacherCount = sorted.filter((x) => x.audience === "teacher").length;
  await prisma.$transaction([
    prisma.whatsAppTemplate.deleteMany(),
    prisma.whatsAppTemplate.createMany({
      data: sorted.map((item, index) => ({
        id: item.id,
        audience: item.audience,
        sortOrder: item.audience === "teacher" ? index + 1 : index - teacherCount + 1,
        isActive: item.isActive,
        requires: item.requires ?? [],
        labelAr: item.label_ar,
        labelEn: item.label_en,
        bodyAr: item.body_ar,
        bodyEn: item.body_en,
      })),
    }),
  ]);
  return listWhatsAppTemplates();
}

export async function listWhatsAppTemplates(): Promise<StoredWhatsAppTemplate[]> {
  const rows = await prisma.whatsAppTemplate.findMany();
  if (rows.length === 0) return replaceAll(DEFAULT_WHATSAPP_TEMPLATES);
  return orderByAudience(rows.map(toTemplate));
}

export async function saveWhatsAppTemplates(items: WhatsAppTemplateInput[]): Promise<StoredWhatsAppTemplate[]> {
  return replaceAll(items.map((item) => ({ ...item, sortOrder: item.sortOrder ?? 0, isActive: item.isActive ?? true })));
}

export async function resetWhatsAppTemplates(): Promise<StoredWhatsAppTemplate[]> {
  return replaceAll(DEFAULT_WHATSAPP_TEMPLATES);
}
