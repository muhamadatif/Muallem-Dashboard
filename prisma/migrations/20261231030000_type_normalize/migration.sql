UPDATE "School" SET type = 'international' WHERE type IN ('دولية', 'International School');
UPDATE "School" SET type = 'language' WHERE type IN ('لغات', 'خاصة لغات', 'Language School');
UPDATE "School" SET type = 'private' WHERE type IN ('خاصة', 'Private School');
UPDATE "School" SET type = 'nursery' WHERE type IN ('حضانة', 'Nursery School');