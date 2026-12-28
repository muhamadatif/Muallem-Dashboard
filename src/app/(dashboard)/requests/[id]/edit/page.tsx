import { Suspense } from "react";
import SchoolEditView from "@/features/schools/components/SchoolEditView";

export default function RequestEditPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <SchoolEditView />
    </Suspense>
  );
}
