-- Idempotent migration: extend School with contact/stage metadata and backfill stages from requests.

ALTER TABLE "School" ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS phone2 TEXT;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS whatsapp TEXT;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS stages TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE "School" ADD COLUMN IF NOT EXISTS all_stages BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE "School" s
SET stages = COALESCE((
  SELECT ARRAY_AGG(DISTINCT stage_key)
  FROM (
    SELECT LOWER(TRIM(BOTH '|' FROM x)) AS stage_key
    FROM "Vacancy" v,
    LATERAL unnest(string_to_array(v."educationStage", '|')) AS x
    WHERE v."schoolId" = s.id
  ) t
  WHERE stage_key IN ('nursery','primary','prep','secondary')
), ARRAY[]::text[]),
all_stages = COALESCE((
  SELECT bool_or(v."educationStage" LIKE '%|all|%')
  FROM "Vacancy" v WHERE v."schoolId" = s.id
), false)
WHERE s.stages = ARRAY[]::text[] AND s.all_stages = false;
