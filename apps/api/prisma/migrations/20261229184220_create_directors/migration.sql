-- CreateTable
CREATE TABLE "directors" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "photo_url" TEXT,
    "country" CHAR(2),
    "website" TEXT,
    "social_links" JSONB,
    "pitch_video_asset_id" TEXT,

    CONSTRAINT "directors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "director_translations" (
    "director_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "bio" TEXT NOT NULL,

    CONSTRAINT "director_translations_pkey" PRIMARY KEY ("director_id","locale")
);

-- CreateIndex
CREATE UNIQUE INDEX "directors_slug_key" ON "directors"("slug");

-- AddForeignKey
ALTER TABLE "directors" ADD CONSTRAINT "directors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "director_translations" ADD CONSTRAINT "director_translations_director_id_fkey" FOREIGN KEY ("director_id") REFERENCES "directors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "director_translations" ADD CONSTRAINT "director_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
