import { NextResponse } from "next/server";
import { resetWhatsAppTemplates } from "@/features/settings/server/whatsapp-templates.queries";

export async function POST() {
  return NextResponse.json(await resetWhatsAppTemplates());
}
