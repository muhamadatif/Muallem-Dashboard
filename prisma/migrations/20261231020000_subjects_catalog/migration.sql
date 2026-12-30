CREATE TABLE "subjects" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "label_ar" TEXT NOT NULL,
  "label_en" TEXT NOT NULL,
  "aliases" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "subjects_key_key" ON "subjects"("key");
CREATE INDEX "subjects_sort_idx" ON "subjects"("sort_order");