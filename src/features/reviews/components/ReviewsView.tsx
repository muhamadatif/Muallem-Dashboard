"use client";

import { useState } from "react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import { useLang } from "@/lib/i18n";
import { useDeleteReview, useReviews, useSetReviewStatus } from "../hooks/useReviews";

export default function ReviewsView() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const { data: reviews, isPending } = useReviews(tab);
  const setStatus = useSetReviewStatus();
  const del = useDeleteReview();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-white">{ar ? "الآراء" : "Reviews"}</h1>
      <div className="flex gap-2">
        <Button variant={tab === "pending" ? "primary" : "ghost"} onClick={() => setTab("pending")}>
          {ar ? "قيد المراجعة" : "Pending"}
        </Button>
        <Button variant={tab === "approved" ? "primary" : "ghost"} onClick={() => setTab("approved")}>
          {ar ? "منشورة" : "Published"}
        </Button>
      </div>

      {isPending ? (
        <p className="text-slate-400">{t.common.loading}</p>
      ) : (reviews ?? []).length === 0 ? (
        <GlassCard className="p-6 text-center text-slate-400">{ar ? "لا توجد آراء." : "No reviews."}</GlassCard>
      ) : (
        <div className="flex flex-col gap-4">
          {(reviews ?? []).map((r) => (
            <GlassCard key={r.id} className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-white">{r.institution.name}</p>
                  <p className="text-xs text-slate-400">{ar ? "التقييم" : "Rating"}: {r.rating}/5</p>
                  {r.displayName && <p className="text-xs text-slate-400">{r.displayName}</p>}
                  <p className="mt-2 text-sm text-slate-200">{r.body}</p>
                  <p className="mt-2 text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB")}</p>
                </div>
                <div className="flex gap-2">
                  {tab === "pending" && (
                    <>
                      <Button onClick={() => setStatus.mutate({ id: r.id, status: "approved" })} disabled={setStatus.isPending}>
                        {ar ? "موافقة" : "Approve"}
                      </Button>
                      <Button variant="ghost" onClick={() => setStatus.mutate({ id: r.id, status: "rejected" })} disabled={setStatus.isPending}>
                        {ar ? "رفض" : "Reject"}
                      </Button>
                    </>
                  )}
                  {tab === "approved" && (
                    <Button variant="ghost" onClick={() => setStatus.mutate({ id: r.id, status: "pending" })} disabled={setStatus.isPending}>
                      {ar ? "إلغاء النشر" : "Unpublish"}
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => { if (confirm(ar ? "حذف الرأي؟" : "Delete review?")) del.mutate(r.id); }} disabled={del.isPending} className="text-rose-300">
                    {ar ? "حذف" : "Delete"}
                  </Button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
