-- Honest $0.99 pricing (clear regular_price_cents), hide kitten-night and
-- christmas-cat (existing Invites & Purchases stay intact), and extend
-- purchases to support multi-theme Bundles. Additive only; safe to re-run.
UPDATE "themes"
SET "price_cents" = 0, "regular_price_cents" = NULL, "is_active" = true, "sort_order" = 0
WHERE "id" = 'kitten-soft';--> statement-breakpoint
UPDATE "themes"
SET "price_cents" = 99, "regular_price_cents" = NULL, "is_active" = true, "sort_order" = 1
WHERE "id" = 'love-notes';--> statement-breakpoint
UPDATE "themes"
SET "price_cents" = 99, "regular_price_cents" = NULL, "is_active" = true, "sort_order" = 2
WHERE "id" = 'valentine-kitten';--> statement-breakpoint
UPDATE "themes"
SET "price_cents" = 99, "regular_price_cents" = NULL, "is_active" = true, "sort_order" = 3
WHERE "id" = 'envelope';--> statement-breakpoint
UPDATE "themes"
SET "price_cents" = 99, "regular_price_cents" = NULL, "is_active" = true, "sort_order" = 4
WHERE "id" = 'binder';--> statement-breakpoint
UPDATE "themes"
SET "regular_price_cents" = NULL, "is_active" = false, "sort_order" = 5
WHERE "id" = 'kitten-night';--> statement-breakpoint
UPDATE "themes"
SET "regular_price_cents" = NULL, "is_active" = false, "sort_order" = 6
WHERE "id" = 'christmas-cat';--> statement-breakpoint
ALTER TABLE "purchases" ALTER COLUMN "theme_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "purchases" ADD COLUMN IF NOT EXISTS "bundle_id" text;--> statement-breakpoint
ALTER TABLE "purchases" DROP CONSTRAINT IF EXISTS "purchases_exactly_one_target";--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_exactly_one_target" CHECK (("theme_id" IS NOT NULL AND "bundle_id" IS NULL) OR ("theme_id" IS NULL AND "bundle_id" IS NOT NULL));--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "purchases_user_bundle_idx" ON "purchases" USING btree ("user_id","bundle_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "purchases_one_paid_per_bundle" ON "purchases" USING btree ("user_id","bundle_id") WHERE ("purchases"."status" = 'paid' AND "purchases"."bundle_id" IS NOT NULL);
