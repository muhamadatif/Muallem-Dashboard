import { Suspense } from "react";
import InstitutionDetailView from "@/features/schools/components/InstitutionDetailView";

export default function InstitutionDetailPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <InstitutionDetailView />
    </Suspense>
  );
}
