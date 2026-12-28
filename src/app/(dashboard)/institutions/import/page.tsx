import { Suspense } from "react";
import InstitutionImportView from "@/features/schools/components/InstitutionImportView";

export default function InstitutionImportPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <InstitutionImportView />
    </Suspense>
  );
}
