-- CreateEnum
CREATE TYPE "director_role" AS ENUM ('director', 'codirector');

-- CreateTable
CREATE TABLE "film_directors" (
    "film_id" UUID NOT NULL,
    "director_id" UUID NOT NULL,
    "role" "director_role" NOT NULL DEFAULT 'director',

    CONSTRAINT "film_directors_pkey" PRIMARY KEY ("film_id","director_id")
);

-- CreateTable
CREATE TABLE "film_genres" (
    "film_id" UUID NOT NULL,
    "genre_id" UUID NOT NULL,

    CONSTRAINT "film_genres_pkey" PRIMARY KEY ("film_id","genre_id")
);

-- CreateTable
CREATE TABLE "film_subtitles" (
    "film_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "file_url" TEXT NOT NULL,

    CONSTRAINT "film_subtitles_pkey" PRIMARY KEY ("film_id","locale")
);

-- CreateIndex
CREATE INDEX "film_directors_director_id_idx" ON "film_directors"("director_id");

-- CreateIndex
CREATE INDEX "film_genres_genre_id_idx" ON "film_genres"("genre_id");

-- AddForeignKey
ALTER TABLE "film_directors" ADD CONSTRAINT "film_directors_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_directors" ADD CONSTRAINT "film_directors_director_id_fkey" FOREIGN KEY ("director_id") REFERENCES "directors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_genres" ADD CONSTRAINT "film_genres_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_genres" ADD CONSTRAINT "film_genres_genre_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "genres"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_subtitles" ADD CONSTRAINT "film_subtitles_film_id_fkey" FOREIGN KEY ("film_id") REFERENCES "films"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "film_subtitles" ADD CONSTRAINT "film_subtitles_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
