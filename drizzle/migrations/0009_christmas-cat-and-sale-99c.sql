-- Christmas Cat Theme + 50% off holiday sale ($1.99 -> $0.99) on Paid themes.
-- Kitten Soft remains free (0 / NULL). Safe to re-run; additive only.
INSERT INTO "themes" ("id", "name", "price_cents", "regular_price_cents", "is_active", "sort_order")
VALUES ('christmas-cat', 'Christmas Cat', 99, 199, true, 4)
ON CONFLICT ("id") DO UPDATE
SET
  "name" = EXCLUDED."name",
  "price_cents" = EXCLUDED."price_cents",
  "regular_price_cents" = EXCLUDED."regular_price_cents",
  "sort_order" = EXCLUDED."sort_order";--> statement-breakpoint
UPDATE "themes"
SET "price_cents" = 99, "regular_price_cents" = 199
WHERE "id" IN ('envelope', 'binder', 'kitten-night');--> statement-breakpoint
UPDATE "themes"
SET "price_cents" = 0, "regular_price_cents" = NULL
WHERE "id" = 'kitten-soft';
