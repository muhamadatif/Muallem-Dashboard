import api from "@/lib/http/client";
import type { ReviewRecord } from "../server/reviews.queries";

export const fetchReviews = async (status: string) => {
  const res = await api.get<ReviewRecord[]>("/api/reviews", { params: status ? { status } : {} });
  return res.data;
};

export const setReviewStatus = async (payload: { id: string; status: "pending" | "approved" | "rejected" }) => {
  const res = await api.patch("/api/reviews", payload);
  return res.data;
};

export const deleteReview = async (id: string) => {
  const res = await api.delete(`/api/reviews?id=${encodeURIComponent(id)}`);
  return res.data;
};
