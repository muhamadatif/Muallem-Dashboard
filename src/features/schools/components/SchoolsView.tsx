"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Plus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import ViewToggle from "@/components/ui/ViewToggle";
import Pagination from "@/components/ui/Pagination";
import { itemVariants, listVariants } from "@/lib/motion";
import { useCreateMatch, useUpdateMatchStatus } from "@/features/matching/hooks/useMatchMutations";
import type { MatchStatus } from "@/features/matching/types";
import { useToggleVacancyStatus } from "../hooks/useToggleVacancyStatus";
import { useVacancies } from "../hooks/useVacancies";
import { useVacancyFilters } from "../hooks/useVacancyFilters";
import SchoolFilterBar from "./SchoolFilterBar";
import SchoolRequestFormDialog from "./SchoolRequestFormDialog";
import VacanciesTable from "./VacanciesTable";
import VacancyCard from "./VacancyCard";
import VacancyMatchesPanel from "@/features/matching/components/VacancyMatchesPanel";
import { useLang } from "@/lib/i18n";

const PAGE_SIZE = 10;

export default function SchoolsView() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { filters, update, reset, activeCount, query } = useVacancyFilters();
  const vacancies = useVacancies(query);
  const toggleStatus = useToggleVacancyStatus();
  const createMatch = useCreateMatch();
  const updateStatus = useUpdateMatchStatus();
  const [view, setView] = useState<"table" | "cards">("table");
  const [page, setPage] = useState(1);
  const [matchesId, setMatchesId] = useState<string | null>(null);
  const matchesVacancy = (vacancies.data ?? []).find((v) => v.id === matchesId);
  const [creating, setCreating] = useState(false);

  const records = vacancies.data ?? [];
  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const paged = useMemo(() => records.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [records, page]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={ar ? "الطلبات" : "Requests"}
        description={ar ? "كل طلبات المدارس وأولياء الأمور. إدارة الطلبات ومتابعتها." : "All requests from schools and parents. Manage and track requests."}
        actions={
          <Button icon={<Plus aria-hidden="true" className="h-4 w-4" />} onClick={() => setCreating(true)}>
            {t.create.addRequest}
          </Button>
        }
      />
      <SchoolRequestFormDialog open={creating} onClose={() => setCreating(false)} />

      <SchoolFilterBar
        filters={filters}
        onChange={update}
        onReset={reset}
        activeCount={activeCount}
        resultCount={vacancies.data ? records.length : undefined}
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{ar ? `${records.length} نتيجة` : `${records.length} result${records.length === 1 ? "" : "s"}`}</p>
        <ViewToggle mode={view} onChange={setView} />
      </div>

      {vacancies.isPending ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          title={ar ? "لا توجد نتائج" : "No vacancies match these filters"}
          description={ar ? "جرب تغيير الفلاتر أو مسحها." : "Try another governorate or clear the filters to see every school."}
          icon={<Building2 aria-hidden="true" className="h-6 w-6" />}
        />
      ) : view === "table" ? (
        <>
          <VacanciesTable
            vacancies={paged}
            onToggleStatus={(id, status) => toggleStatus.mutate({ id, status })}
            togglingId={toggleStatus.isPending ? (toggleStatus.variables?.id ?? null) : null}
            onOpenMatches={setMatchesId}
          />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      ) : (
        <>
          <motion.div variants={listVariants} initial="hidden" animate="show" className="grid gap-5 xl:grid-cols-2">
            {paged.map((vacancy) => (
              <motion.div key={vacancy.id} variants={itemVariants}>
                <VacancyCard
                  vacancy={vacancy}
                  onToggleStatus={(status) => toggleStatus.mutate({ id: vacancy.id, status })}
                  togglingStatus={toggleStatus.isPending && toggleStatus.variables?.id === vacancy.id}
                  onMatch={(teacherId) => createMatch.mutate({ teacherId, vacancyId: vacancy.id })}
                  matching={createMatch.isPending && createMatch.variables?.vacancyId === vacancy.id}
                  matchFailed={createMatch.isError && createMatch.variables?.vacancyId === vacancy.id}
                  onStatusChange={(matchId, status: MatchStatus) => updateStatus.mutate({ id: matchId, status })}
                  onOpenMatches={() => setMatchesId(vacancy.id)}
                />
              </motion.div>
            ))}
          </motion.div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
      <VacancyMatchesPanel
        open={!!matchesId}
        onClose={() => setMatchesId(null)}
        vacancyId={matchesId}
        vacancySubject={matchesVacancy?.subject ?? ""}
      />
    </div>
  );
}
