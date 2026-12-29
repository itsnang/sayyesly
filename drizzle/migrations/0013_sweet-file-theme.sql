-- Sweet File Theme ($0.99 honest everyday price), featured at sort_order = 3.
-- Shifts envelope/binder/kitten-night/christmas-cat sort orders cleanly and
-- keeps hidden themes inactive. Safe to re-run; additive only.
INSERT INTO "themes" ("id", "name", "price_cents", "regular_price_cents", "is_active", "sort_order")
VALUES ('sweet-file', 'Sweet File', 99, NULL, true, 3)
ON CONFLICT ("id") DO UPDATE
SET
  "name" = EXCLUDED."name",
  "price_cents" = EXCLUDED."price_cents",
  "regular_price_cents" = EXCLUDED."regular_price_cents",
  "is_active" = EXCLUDED."is_active",
  "sort_order" = EXCLUDED."sort_order";--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 4 WHERE "id" = 'envelope';--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 5 WHERE "id" = 'binder';--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 6, "is_active" = false WHERE "id" = 'kitten-night';--> statement-breakpoint
UPDATE "themes" SET "sort_order" = 7, "is_active" = false WHERE "id" = 'christmas-cat';
