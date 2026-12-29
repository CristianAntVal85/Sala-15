-- CreateEnum
CREATE TYPE "tag_type" AS ENUM ('mood', 'festival', 'award', 'theme', 'collection');

-- CreateEnum
CREATE TYPE "film_extra_type" AS ENUM ('making_of', 'commentary', 'script', 'trailer', 'other');

-- CreateTable
CREATE TABLE "tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" "tag_type" NOT NULL,
    "slug" TEXT NOT NULL,
    "metadata" JSONB,

    CONSTRAINT "tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tag_translations" (
    "tag_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "tag_translations_pkey" PRIMARY KEY ("tag_id","locale")
);

-- CreateTable
CREATE TABLE "film_tags" (
    "film_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    "position" SMALLINT,

    CONSTRAINT "film_tags_pkey" PRIMARY KEY ("film_id","tag_id")
);

-- CreateTable
CREATE TABLE "credits" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "film_id" UUID NOT NULL,
    "person_name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "sort_order" SMALLINT NOT NULL,

    CONSTRAINT "credits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "film_extras" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "film_id" UUID NOT NULL,
    "type" "film_extra_type" NOT NULL,
    "video_asset_id" TEXT,
    "file_url" TEXT,
    "subscribers_only" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "film_extras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "film_extra_translations" (
    "extra_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "title" TEXT NOT NULL,

    CONSTRAINT "film_extra_translations_pkey" PRIMARY KEY ("extra_id","locale")
);

-- CreateTable
CREATE TABLE "premieres" (
    "film_id" UUID NOT NULL,
    "presentation_video_asset_id" TEXT,
    "live_event_url" TEXT,

    CONSTRAINT "premieres_pkey" PRIMARY KEY ("film_id")
);

-- CreateTable
CREATE TABLE "premiere_translations" (
    "film_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "presentation" TEXT NOT NULL,

    CONSTRAINT "premiere_translations_pkey" PRIMARY KEY ("film_id","locale")
);

-- CreateTable
CREATE TABLE "creator_invitations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "director_id" UUID,
    "token_hash" TEXT NOT NULL,
    "invited_by" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "accepted_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "creator_invitations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tags_type_slug_key" ON "tags"("type", "slug");

-- CreateIndex
CREATE INDEX "film_tags_tag_id_idx" ON "film_tags"("tag_id");

-- CreateIndex
CREATE INDEX "credits_film_id_idx" ON "credits"("film_id");

-- CreateIndex
CREATE INDEX "film_extras_film_id_idx" ON "film_extras"("film_id");

-- CreateIndex
CREATE UNIQUE INDEX "creator_invitations_token_hash_key" ON "creator_invitations"("token_hash");

-- AddForeignKey
ALTER TABLE "tag_translations" ADD CONSTRAINT "tag_translations_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tag_translations" ADD CONSTRAINT "tag_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_tags" ADD CONSTRAINT "film_tags_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_tags" ADD CONSTRAINT "film_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credits" ADD CONSTRAINT "credits_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_extras" ADD CONSTRAINT "film_extras_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_extra_translations" ADD CONSTRAINT "film_extra_translations_extra_id_fkey" FOREIGN KEY ("extra_id") REFERENCES "film_extras"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_extra_translations" ADD CONSTRAINT "film_extra_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "premieres" ADD CONSTRAINT "premieres_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "premiere_translations" ADD CONSTRAINT "premiere_translations_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "premieres"("film_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "premiere_translations" ADD CONSTRAINT "premiere_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_invitations" ADD CONSTRAINT "creator_invitations_director_id_fkey" FOREIGN KEY ("director_id") REFERENCES "directors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_invitations" ADD CONSTRAINT "creator_invitations_invited_by_fkey" FOREIGN KEY ("invited_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Same rule as users.email.
ALTER TABLE "creator_invitations"
    ADD CONSTRAINT "creator_invitations_email_lowercase" CHECK ("email" = lower("email"));
