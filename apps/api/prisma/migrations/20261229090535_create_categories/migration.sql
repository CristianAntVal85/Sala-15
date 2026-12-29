-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "sort_order" SMALLINT NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "category_translations" (
    "category_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "category_translations_pkey" PRIMARY KEY ("category_id","locale")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- AddForeignKey
ALTER TABLE "category_translations" ADD CONSTRAINT "category_translations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category_translations" ADD CONSTRAINT "category_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "locales"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Reference data: the four editorial categories. Only Spanish is mandatory.
INSERT INTO "categories" ("slug", "sort_order") VALUES
    ('cortometrajes', 1),
    ('opera-prima', 2),
    ('escuelas-de-cine', 3),
    ('experimental-ia', 4);

INSERT INTO "category_translations" ("category_id", "locale", "name", "description")
SELECT c."id", 'es', t."name", t."description"
FROM "categories" c
JOIN (VALUES
    ('cortometrajes', 'Cortometrajes', 'Realizadores con al menos un cortometraje anterior.'),
    ('opera-prima', 'Opera Prima', 'Nuevos realizadores y primeros trabajos.'),
    ('escuelas-de-cine', 'Escuelas de cine', 'Trabajos producidos en el ámbito académico.'),
    ('experimental-ia', 'Experimental IA', 'Trabajos realizados con inteligencia artificial.')
) AS t("slug", "name", "description") ON t."slug" = c."slug";
