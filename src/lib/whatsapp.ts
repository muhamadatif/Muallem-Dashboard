/** Egyptian phone numbers -> wa.me link (strips 00/0, ensures 20 country code). */
export function whatsappHref(phone: string | null | undefined): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  let normalized = digits;
  if (normalized.startsWith("00")) normalized = normalized.slice(2);
  if (normalized.startsWith("0")) normalized = "20" + normalized.slice(1);
  else if (!normalized.startsWith("20") && normalized.length === 10) normalized = "20" + normalized;
  return normalized.length >= 10 ? `https://wa.me/${normalized}` : null;
}

/** Build a wa.me link with an optional pre-filled message (digits-only phone after wa.me/). */
export function whatsappMessageHref(phone: string | null | undefined, text?: string | null): string | null {
  const base = whatsappHref(phone);
  if (!base) return null;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
