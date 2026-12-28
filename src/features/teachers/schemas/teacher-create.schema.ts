import { z } from "zod";
import { governoratesAr } from "@/lib/governorates";
import { AVAILABILITY, STAGES } from "@/lib/options";
import { SUBJECT_KEYS } from "@/lib/subjects";

export const keyEnum = (keys: string[]) => z.enum(keys as [string, ...string[]]);

export const phoneSchema = z.string().trim().min(7).max(20).regex(/^[+\d\s()-]+$/);

export const emailSchema = z.union([z.literal(""), z.email().max(120)]);

export const optionalInt = (max = 1_000_000) =>
  z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().int().nonnegative().max(max).nullable(),
  );

export const governorateSchema = z.string().min(1).refine((value) => governoratesAr.includes(value));

export const teacherCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: phoneSchema,
  email: emailSchema,
  subjects: z.array(keyEnum(SUBJECT_KEYS)).min(1).max(SUBJECT_KEYS.length),
  educationStage: keyEnum(STAGES.map((s) => s.key)),
  governorate: governorateSchema,
  city: z.string().trim().min(1).max(100),
  yearsExperience: optionalInt(60),
  salaryMin: optionalInt(),
  salaryMax: optionalInt(),
  availability: keyEnum(AVAILABILITY.map((a) => a.key)),
  cvUrl: z.string().min(1).nullable().optional(),
});

export type TeacherCreatePayload = z.infer<typeof teacherCreateSchema>;
