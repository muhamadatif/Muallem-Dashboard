import { NextResponse } from "next/server";
import { z } from "zod";
import { listWhatsAppTemplates, saveWhatsAppTemplates } from "@/features/settings/server/whatsapp-templates.queries";
import { validateWhatsAppTemplate } from "@/lib/whatsapp-templates";

export async function GET() {
  return NextResponse.json(await listWhatsAppTemplates());
}

const templateSchema = z.object({
  id: z.string().min(1).max(100),
  audience: z.enum(["teacher", "school"]),
  label_ar: z.string().trim().min(1).max(120),
  label_en: z.string().trim().min(1).max(120),
  body_ar: z.string().trim().min(1).max(4000),
  body_en: z.string().trim().min(1).max(4000),
  requires: z.array(z.string()).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

const saveSchema = z.object({
  templates: z.array(templateSchema).max(60),
});

export async function PUT(req: Request) {
  const parsed = saveSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const ids = parsed.data.templates.map((item) => item.id);
  if (new Set(ids).size !== ids.length) return NextResponse.json({ message: "Duplicate template ids" }, { status: 400 });
  for (const item of parsed.data.templates) {
    const error = validateWhatsAppTemplate(item, item.audience);
    if (error) return NextResponse.json({ message: "Invalid template body", error }, { status: 400 });
  }
  return NextResponse.json(await saveWhatsAppTemplates(parsed.data.templates));
}
