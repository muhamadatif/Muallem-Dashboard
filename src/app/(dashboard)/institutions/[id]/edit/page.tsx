import { Suspense } from "react";
import InstitutionEditView from "@/features/schools/components/InstitutionEditView";

export default function InstitutionEditPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <InstitutionEditView />
    </Suspense>
  );
}
