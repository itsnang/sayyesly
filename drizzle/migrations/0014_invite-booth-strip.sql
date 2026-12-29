-- Optional couple photostrip saved on a confirmed Yes Answer from /invite/[slug]/booth.
-- Additive nullable column; safe to re-run and zero downtime for existing Invites.
ALTER TABLE "answers" ADD COLUMN IF NOT EXISTS "booth_strip_url" text;
