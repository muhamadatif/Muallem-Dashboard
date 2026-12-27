"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Plus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import ViewToggle from "@/components/ui/ViewToggle";
import Pagination from "@/components/ui/Pagination";
import { itemVariants, listVariants } from "@/lib/motion";
import { useCreateMatch, useUpdateMatchStatus } from "@/features/matching/hooks/useMatchMutations";
import type { MatchStatus } from "@/features/matching/types";
import { useTeacherFilters } from "../hooks/useTeacherFilters";
import { useTeachers } from "../hooks/useTeachers";
import { useVerifyTeacher } from "../hooks/useVerifyTeacher";
import TeacherFilterBar from "./TeacherFilterBar";
import TeachersTable from "./TeachersTable";
import TeacherCard from "./TeacherCard";
import TeacherFormDialog from "./TeacherFormDialog";
import { useLang } from "@/lib/i18n";

const PAGE_SIZE = 10;

export default function TeachersView() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { filters, update, reset, activeCount, query } = useTeacherFilters();
  const teachers = useTeachers(query);
  const verify = useVerifyTeacher();
  const createMatch = useCreateMatch();
  const updateStatus = useUpdateMatchStatus();
  const [view, setView] = useState<"table" | "cards">("table");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  const records = teachers.data ?? [];
  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const paged = useMemo(() => records.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [records, page]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={ar ? "المدرسين" : "Teachers"}
        description={ar ? "كل المدرسين المسجلين. قم بتوثيق الملفات واختيار الأنسب للوظائف." : "Every teacher who signed up. Verify profiles and pick the vacancy that fits each one best."}
        actions={
          <Button icon={<Plus aria-hidden="true" className="h-4 w-4" />} onClick={() => setCreating(true)}>
            {t.create.addTeacher}
          </Button>
        }
      />
      <TeacherFormDialog open={creating} onClose={() => setCreating(false)} />

      <TeacherFilterBar
        filters={filters}
        onChange={update}
        onReset={reset}
        activeCount={activeCount}
        resultCount={teachers.data ? records.length : undefined}
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{teachers.isPending ? (ar ? "جارٍ التحميل…" : "Loading…") : (ar ? `${records.length} نتيجة` : `${records.length} result${records.length === 1 ? "" : "s"}`)}</p>
        <ViewToggle mode={view} onChange={setView} />
      </div>

      {teachers.isPending ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          title={ar ? "لا توجد نتائج" : "No teachers match these filters"}
          description={ar ? "جرب تغيير الفلاتر أو مسحها." : "Try a different governorate, stage or clear the filters."}
          icon={<GraduationCap aria-hidden="true" className="h-6 w-6" />}
        />
      ) : view === "table" ? (
        <>
          <TeachersTable
            teachers={paged}
            onToggleVerified={(id, verified) => verify.mutate({ id, verified })}
            verifyingId={verify.isPending ? (verify.variables?.id ?? null) : null}
          />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      ) : (
        <>
          <motion.div variants={listVariants} initial="hidden" animate="show" className="grid gap-5 xl:grid-cols-2">
            {paged.map((teacher) => (
              <motion.div key={teacher.id} variants={itemVariants}>
                <TeacherCard
                  teacher={teacher}
                  onToggleVerified={(verified) => verify.mutate({ id: teacher.id, verified })}
                  verifying={verify.isPending && verify.variables?.id === teacher.id}
                  onMatch={(vacancyId) => createMatch.mutate({ teacherId: teacher.id, vacancyId })}
                  matching={createMatch.isPending && createMatch.variables?.teacherId === teacher.id}
                  matchFailed={createMatch.isError && createMatch.variables?.teacherId === teacher.id}
                  onStatusChange={(matchId, status: MatchStatus) => updateStatus.mutate({ id: matchId, status })}
                />
              </motion.div>
            ))}
          </motion.div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
