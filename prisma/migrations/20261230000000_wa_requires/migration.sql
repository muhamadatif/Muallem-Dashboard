-- Idempotent migration: add requires column to whatsapp_templates and backfill defaults.

ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS requires TEXT[] NOT NULL DEFAULT '{}';

UPDATE whatsapp_templates SET requires = ARRAY['subject'] WHERE id = 'default-school-chase';
UPDATE whatsapp_templates SET requires = ARRAY['vacancy_title'] WHERE id = 'default-school-match';
