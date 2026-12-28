import { Suspense } from "react";
import InstitutionCreateView from "@/features/schools/components/InstitutionCreateView";

export default function InstitutionCreatePage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <InstitutionCreateView />
    </Suspense>
  );
}
