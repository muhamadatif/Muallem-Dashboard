import { Suspense } from "react";
import TeacherDetailView from "@/features/teachers/components/TeacherDetailView";

export default function TeacherDetailPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <TeacherDetailView />
    </Suspense>
  );
}
