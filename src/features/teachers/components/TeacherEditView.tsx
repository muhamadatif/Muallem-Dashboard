"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { fetchTeachers } from "@/features/teachers/services/teachers.service";
import TeacherFormDialog from "@/features/teachers/components/TeacherFormDialog";
import type { TeacherRecord } from "@/features/teachers/types";

export default function TeacherEditView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [open, setOpen] = useState(true);

  const { data: teachers, isPending } = useQuery({ queryKey: ["teachers"], queryFn: () => fetchTeachers({ governorate: "", district: "", stage: "", subject: "", availability: "", verified: "", q: "" }) });
  const teacher = (teachers ?? []).find((x) => x.id === id) as TeacherRecord | undefined;

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!teacher) return <p className="text-slate-400">{ar ? "لم يُعثر على المدرس." : "Teacher not found."}</p>;

  return (
    <TeacherFormDialog
      open
      pageMode
      teacher={teacher}
      onClose={() => router.back()}
    />
  );
}
