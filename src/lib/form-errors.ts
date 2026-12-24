import type { ZodIssue } from "zod";

export const issuesToFieldErrors = (
  issues: ZodIssue[],
  messages: { required: string; invalid: string },
): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? "");
    if (!field || errors[field]) continue;
    errors[field] = issue.code === "too_small" || issue.message === "required" ? messages.required : messages.invalid;
  }
  return errors;
};
