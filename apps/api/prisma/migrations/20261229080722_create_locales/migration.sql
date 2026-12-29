-- CreateTable
CREATE TABLE "locales" (
    "code" VARCHAR(10) NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "locales_pkey" PRIMARY KEY ("code")
);

-- Reference data: the app needs it in every environment, and production only runs migrations.
INSERT INTO "locales" ("code", "name", "active") VALUES
    ('es', 'Español', true),
    ('en', 'English', false),
    ('eu', 'Euskara', false),
    ('ca', 'Català', false),
    ('gl', 'Galego', false);
