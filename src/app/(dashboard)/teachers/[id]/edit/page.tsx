import { Suspense } from "react";
import TeacherEditView from "@/features/teachers/components/TeacherEditView";

export default function TeacherEditPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <TeacherEditView />
    </Suspense>
  );
}
