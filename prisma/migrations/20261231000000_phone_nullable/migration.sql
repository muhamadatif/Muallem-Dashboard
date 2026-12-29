-- Idempotent migration: make School.phone nullable.

ALTER TABLE "School" ALTER COLUMN phone DROP NOT NULL;
