-- CreateTable
CREATE TABLE "genres" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,

    CONSTRAINT "genres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "genre_translations" (
    "genre_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "genre_translations_pkey" PRIMARY KEY ("genre_id","locale")
);

-- CreateIndex
CREATE UNIQUE INDEX "genres_slug_key" ON "genres"("slug");

-- AddForeignKey
ALTER TABLE "genre_translations" ADD CONSTRAINT "genre_translations_genre_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "genres"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "genre_translations" ADD CONSTRAINT "genre_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Initial genres. Only Spanish is mandatory.
INSERT INTO "genres" ("slug") VALUES
    ('accion'),
    ('animacion'),
    ('comedia'),
    ('documental'),
    ('drama'),
    ('social'),
    ('terror');

INSERT INTO "genre_translations" ("genre_id", "locale", "name")
SELECT g."id", 'es', t."name"
FROM "genres" g
JOIN (VALUES
    ('accion', 'Acción'),
    ('animacion', 'Animación'),
    ('comedia', 'Comedia'),
    ('documental', 'Documental'),
    ('drama', 'Drama'),
    ('social', 'Social'),
    ('terror', 'Terror')
) AS t("slug", "name") ON t."slug" = g."slug";
