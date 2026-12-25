import { z } from "zod";
import { SCHOOL_TYPES } from "@/lib/options";
import { REQUEST_STAGE_KEYS } from "@/lib/stages";
import { SUBJECT_KEYS } from "@/lib/subjects";
import { emailSchema, governorateSchema, keyEnum, optionalInt, phoneSchema } from "@/features/teachers/schemas/teacher-create.schema";

export const schoolRequestSchema = z
  .object({
    applicantType: z.enum(["institution", "individual"]),
    schoolName: z.string().trim().min(2).max(150),
    schoolType: z.union([z.literal(""), keyEnum(SCHOOL_TYPES.map((t) => t.key))]),
    governorate: governorateSchema,
    city: z.string().trim().min(1).max(100),
    contactPerson: z.string().trim().max(120),
    phone: phoneSchema,
    email: emailSchema,
    subjects: z.array(keyEnum(SUBJECT_KEYS)).min(1).max(SUBJECT_KEYS.length),
    subjectOther: z.string().trim().max(60).optional().default(""),
    level: z.string().trim().max(50),
    description: z.string().trim().max(4000).optional().default(""),
    requirements: z.string().trim().max(1000).optional().default(""),
    workingHours: z.string().trim().max(120).optional().default(""),
    startDate: z.string().trim().max(40).optional().default(""),
    educationStage: z.array(keyEnum(REQUEST_STAGE_KEYS)).min(1),
    location: z.string().trim().min(3).max(200),
    salaryMin: optionalInt(),
    salaryMax: optionalInt(),
  })
  .superRefine((value, ctx) => {
    if (value.subjects.includes("other") && !value.subjectOther) {
      ctx.addIssue({ code: "custom", message: "required", path: ["subjectOther"], input: value.subjectOther });
    }
  });

export type SchoolRequestPayload = z.infer<typeof schoolRequestSchema>;
