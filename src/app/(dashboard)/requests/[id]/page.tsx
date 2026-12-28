import { Suspense } from "react";
import SchoolDetailView from "@/features/schools/components/SchoolDetailView";

export default function RequestDetailPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <SchoolDetailView />
    </Suspense>
  );
}
