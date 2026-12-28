"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import FormField, { inputClass } from "@/components/ui/FormField";
import SelectField from "@/components/ui/SelectField";
import MultiSelect from "@/components/ui/MultiSelect";
import { useLang } from "@/lib/i18n";
import { useCreateInstitution } from "../hooks/useCreateInstitution";
import { schoolTypeOptions } from "@/lib/options";

const STAGE_KEYS = ["nursery", "primary", "prep", "secondary"];

export default function InstitutionCreateView() {
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const create = useCreateInstitution();

  const [form, setForm] = useState({
    name: "",
    type: "",
    city: "",
    district: "",
    address: "",
    phone: "",
    phone2: "",
    whatsapp: "",
    email: "",
    website: "",
    contactPerson: "",
    sourceUrl: "",
    verified: false,
    notes: "",
    stages: [] as string[],
    allStages: false,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate(
      {
        name: form.name.trim(),
        type: form.type || "أخرى",
        city: form.city.trim(),
        district: form.district.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim(),
        phone2: form.phone2.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        email: form.email.trim() || null,
        website: form.website.trim() || null,
        contactPerson: form.contactPerson.trim() || null,
        sourceUrl: form.sourceUrl.trim() || null,
        verified: form.verified,
        notes: form.notes.trim() || null,
        stages: form.allStages ? [] : form.stages,
        allStages: form.allStages,
      },
      { onSuccess: (data) => router.push(`/institutions/${data.id}`) },
    );
  };

  const stageOptions = STAGE_KEYS.map((k) => ({ value: k, label: ar ? { nursery: "حضانة", primary: "ابتدائي", prep: "إعدادي", secondary: "ثانوي" }[k]! : k }));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-white">{ar ? "إضافة مدرسة" : "Add school"}</h1>
      <GlassCard className="p-6">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <FormField label={ar ? "الاسم" : "Name"}>
            <input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label={ar ? "النوع" : "Type"}>
            <SelectField label={ar ? "النوع" : "Type"} value={form.type} onChange={(v) => setForm({ ...form, type: v })} options={schoolTypeOptions(lang)} placeholder={ar ? "اختر" : "Select"} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={ar ? "المحافظة" : "Governorate"}>
              <input className={inputClass} required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </FormField>
            <FormField label={ar ? "المنطقة" : "Area"}>
              <input className={inputClass} value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
            </FormField>
          </div>
          <FormField label={ar ? "العنوان" : "Address"}>
            <input className={inputClass} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={ar ? "الهاتف" : "Phone"}>
              <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </FormField>
            <FormField label={ar ? "الهاتف 2" : "Phone 2"}>
              <input className={inputClass} value={form.phone2} onChange={(e) => setForm({ ...form, phone2: e.target.value })} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="WhatsApp">
              <input className={inputClass} value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
            </FormField>
            <FormField label={ar ? "البريد" : "Email"}>
              <input className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </FormField>
          </div>
          <FormField label={ar ? "الموقع" : "Website"}>
            <input className={inputClass} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </FormField>
          <FormField label={ar ? "جهة الاتصال" : "Contact person"}>
            <input className={inputClass} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
          </FormField>
          <FormField label={ar ? "رابط المصدر" : "Source URL"}>
            <input className={inputClass} value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} />
          </FormField>
          <FormField label={ar ? "المراحل" : "Stages"}>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={form.allStages} onChange={(e) => setForm({ ...form, allStages: e.target.checked })} />
                {ar ? "جميع المراحل" : "All stages"}
              </label>
              {!form.allStages && (
                <MultiSelect
                  value={form.stages}
                  onChange={(vals) => setForm({ ...form, stages: vals })}
                  options={stageOptions}
                  placeholder={ar ? "اختر المراحل" : "Select stages"}
                  searchPlaceholder={ar ? "بحث" : "Search"}
                  clearLabel={ar ? "مسح" : "Clear"}
                  noResultsLabel={ar ? "لا توجد نتائج" : "No results"}
                />
              )}
            </div>
          </FormField>
          <FormField label={ar ? "ملاحظات" : "Notes"}>
            <textarea className={inputClass} rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </FormField>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={form.verified} onChange={(e) => setForm({ ...form, verified: e.target.checked })} />
            {ar ? "تم التحقق" : "Verified"}
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => router.push("/institutions")}>{t.settings.cancel}</Button>
            <Button type="submit" disabled={create.isPending}>{ar ? "حفظ" : "Save"}</Button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
