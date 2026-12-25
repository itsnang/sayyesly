-- Love Notes Valentine's Theme ($0.99 sale, $1.99 regular), featured at sort_order = 1.
-- Christmas Cat and all existing themes stay active. Safe to re-run; additive only.
INSERT INTO "themes" ("id", "name", "price_cents", "regular_price_cents", "is_active", "sort_order")
VALUES ('love-notes', 'Love Notes', 99, 199, true, 1)
ON CONFLICT ("id") DO UPDATE
SET
  "name" = EXCLUDED."name",
  "price_cents" = EXCLUDED."price_cents",
  "regular_price_cents" = EXCLUDED."regular_price_cents",
  "is_active" = EXCLUDED."is_active",
  "sort_order" = EXCLUDED."sort_order";--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 2 WHERE "id" = 'kitten-night';--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 3 WHERE "id" = 'envelope';--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 4 WHERE "id" = 'binder';--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 5, "is_active" = true WHERE "id" = 'christmas-cat';
