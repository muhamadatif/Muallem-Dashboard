import { prisma } from "@/lib/prisma";

export type ReviewRecord = {
  id: string;
  rating: number;
  body: string;
  displayName: string | null;
  consentToPublish: boolean;
  status: string;
  createdAt: string;
  publishedAt: string | null;
  institution: { id: string; name: string };
};

export const listReviews = async (status?: string): Promise<ReviewRecord[]> => {
  const rows = await prisma.testimonial.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { institution: true },
  });
  return rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    body: r.body,
    displayName: r.displayName,
    consentToPublish: r.consentToPublish,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
    institution: { id: r.institution.id, name: r.institution.name },
  }));
};

export const setReviewStatus = (id: string, status: "approved" | "rejected" | "pending") =>
  prisma.testimonial.update({
    where: { id },
    data: {
      status,
      publishedAt: status === "approved" ? new Date() : null,
    },
  });

export const deleteReview = (id: string) => prisma.testimonial.delete({ where: { id } });
