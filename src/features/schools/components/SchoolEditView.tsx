"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { fetchVacancies } from "@/features/schools/services/vacancies.service";
import SchoolRequestFormDialog from "@/features/schools/components/SchoolRequestFormDialog";
import type { VacancyRecord } from "@/features/schools/types";

export default function SchoolEditView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [open, setOpen] = useState(true);

  const { data: vacancies, isPending } = useQuery({ queryKey: ["vacancies"], queryFn: () => fetchVacancies({ governorate: "", district: "", stage: "", subject: "", schoolType: "", status: "", q: "", applicantType: "" }) });
  const vacancy = (vacancies ?? []).find((x) => x.id === id) as VacancyRecord | undefined;

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!vacancy) return <p className="text-slate-400">{ar ? "لم يُعثر على الطلب." : "Request not found."}</p>;

  return (
    <SchoolRequestFormDialog
      open
      pageMode
      vacancy={vacancy}
      onClose={() => router.back()}
    />
  );
}
