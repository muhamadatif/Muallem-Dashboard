import { z } from "zod";
import { SCHOOL_TYPES, STAGES } from "@/lib/options";
import { SUBJECT_KEYS } from "@/lib/subjects";
import { emailSchema, governorateSchema, keyEnum, optionalInt, phoneSchema } from "@/features/teachers/schemas/teacher-create.schema";

export const schoolRequestSchema = z.object({
  applicantType: z.enum(["institution", "individual"]),
  schoolName: z.string().trim().min(2).max(150),
  schoolType: z.union([z.literal(""), keyEnum(SCHOOL_TYPES.map((t) => t.key))]),
  governorate: governorateSchema,
  city: z.string().trim().min(1).max(100),
  contactPerson: z.string().trim().max(120),
  phone: phoneSchema,
  email: emailSchema,
  subjects: z.array(keyEnum(SUBJECT_KEYS)).min(1).max(SUBJECT_KEYS.length),
  level: z.string().trim().max(50),
  educationStage: keyEnum(STAGES.map((s) => s.key)),
  location: z.string().trim().min(3).max(200),
  salaryMin: optionalInt(),
  salaryMax: optionalInt(),
  requirements: z.string().trim().max(1000),
});

export type SchoolRequestPayload = z.infer<typeof schoolRequestSchema>;
