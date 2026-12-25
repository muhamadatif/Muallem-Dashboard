"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchReviews, setReviewStatus } from "../services/reviews.service";

export const useReviews = (status: string) =>
  useQuery({ queryKey: ["reviews", status], queryFn: () => fetchReviews(status) });

export const useSetReviewStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setReviewStatus,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
};
