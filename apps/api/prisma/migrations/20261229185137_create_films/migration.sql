-- CreateEnum
CREATE TYPE "film_status" AS ENUM ('draft', 'processing', 'failed', 'ready', 'in_review', 'rejected', 'published', 'archived');

-- CreateTable
CREATE TABLE "films" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "category_id" UUID NOT NULL,
    "uploaded_by" UUID NOT NULL,
    "year" SMALLINT NOT NULL,
    "duration_seconds" INTEGER,
    "country" CHAR(2),
    "original_language" VARCHAR(10),
    "has_dialogue" BOOLEAN NOT NULL DEFAULT true,
    "age_rating" TEXT,
    "poster_url" TEXT,
    "backdrop_url" TEXT,
    "status" "film_status" NOT NULL DEFAULT 'draft',
    "processing_error" TEXT,
    "review_notes" TEXT,
    "is_free" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMPTZ,
    "video_asset_id" TEXT,
    "preview_start_seconds" INTEGER,
    "preview_end_seconds" INTEGER,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "films_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "film_translations" (
    "film_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "title" TEXT NOT NULL,
    "synopsis" TEXT NOT NULL,

    CONSTRAINT "film_translations_pkey" PRIMARY KEY ("film_id","locale")
);

-- CreateIndex
CREATE UNIQUE INDEX "films_slug_key" ON "films"("slug");

-- CreateIndex
CREATE INDEX "films_status_published_at_idx" ON "films"("status", "published_at");

-- CreateIndex
CREATE INDEX "films_duration_seconds_idx" ON "films"("duration_seconds");

-- CreateIndex
CREATE INDEX "films_year_idx" ON "films"("year");

-- CreateIndex
CREATE INDEX "films_category_id_idx" ON "films"("category_id");

-- CreateIndex
CREATE INDEX "films_uploaded_by_idx" ON "films"("uploaded_by");

-- AddForeignKey
ALTER TABLE "films" ADD CONSTRAINT "films_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "films" ADD CONSTRAINT "films_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_translations" ADD CONSTRAINT "film_translations_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_translations" ADD CONSTRAINT "film_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Title search: tolerates typos (pg_trgm) and missing accents (unaccent).
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Indexes only accept IMMUTABLE functions and unaccent() is not one, because it depends on the
-- search_path. Naming the schema and the dictionary removes that dependency.
CREATE FUNCTION immutable_unaccent(text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;

-- Searches must use the same expression, immutable_unaccent("title"), or this index is ignored.
CREATE INDEX "film_translations_title_trgm_idx"
    ON "film_translations" USING GIN (immutable_unaccent("title") gin_trgm_ops);
