// Seeds the free kitten-soft Theme, the site owner as a Creator, and the
// original invite. Safe to re-run: existing rows are left as they are, except
// Theme rows, which are upserted so price/name changes here take effect.
//
//   bun run db:seed        (bun loads .env.local automatically)
//
// Env: DATABASE_URL, SEED_OWNER_TELEGRAM_ID (your own numeric Telegram user ID),
// optional SEED_RECIPIENT_NAME (who the original invite is for).

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { newLinkCode } from "../src/features/invites/utils/codes";
import * as schema from "../src/lib/db/schema";

// The original invite keeps its already-shared link: /i/k1tten-d1n
const HOME_INVITE_SLUG = "k1tten-d1n";

const { DATABASE_URL, SEED_OWNER_TELEGRAM_ID, SEED_RECIPIENT_NAME } = process.env;

if (!DATABASE_URL) throw new Error("DATABASE_URL is not set");
if (!SEED_OWNER_TELEGRAM_ID || !/^\d+$/.test(SEED_OWNER_TELEGRAM_ID)) {
  throw new Error(
    "SEED_OWNER_TELEGRAM_ID must be your own numeric Telegram user ID (a group ID starts with '-' and can't own an invite)",
  );
}

const client = postgres(DATABASE_URL, { max: 1 });
const db = drizzle(client, { schema });

// Every single Paid theme is an honest $0.99 everyday price with no crossed-out regular price (migration 0012).
const PAID = { priceCents: 99, regularPriceCents: null };

async function main() {
  await db
    .insert(schema.themes)
    .values({ id: "kitten-soft", name: "Kitten Soft", priceCents: 0, regularPriceCents: null, isActive: true, sortOrder: 0 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Kitten Soft", priceCents: 0, regularPriceCents: null, isActive: true, sortOrder: 0 },
    });
  await db
    .insert(schema.themes)
    .values({ id: "love-notes", name: "Love Notes", ...PAID, isActive: true, sortOrder: 1 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Love Notes", ...PAID, isActive: true, sortOrder: 1 },
    });
  await db
    .insert(schema.themes)
    .values({ id: "valentine-kitten", name: "Valentine Kitten", ...PAID, isActive: true, sortOrder: 2 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Valentine Kitten", ...PAID, isActive: true, sortOrder: 2 },
    });
  await db
    .insert(schema.themes)
    .values({ id: "sweet-file", name: "Sweet File", ...PAID, isActive: true, sortOrder: 3 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Sweet File", ...PAID, isActive: true, sortOrder: 3 },
    });
  await db
    .insert(schema.themes)
    .values({ id: "envelope", name: "Envelope", ...PAID, isActive: true, sortOrder: 4 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Envelope", ...PAID, isActive: true, sortOrder: 4 },
    });
  await db
    .insert(schema.themes)
    .values({ id: "binder", name: "Binder", ...PAID, isActive: true, sortOrder: 5 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Binder", ...PAID, isActive: true, sortOrder: 5 },
    });
  // Hidden themes: kept in the table so existing Invites and Purchases stay intact.
  await db
    .insert(schema.themes)
    .values({ id: "kitten-night", name: "Kitten Night", ...PAID, isActive: false, sortOrder: 6 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Kitten Night", ...PAID, isActive: false, sortOrder: 6 },
    });
  await db
    .insert(schema.themes)
    .values({ id: "christmas-cat", name: "Christmas Cat", ...PAID, isActive: false, sortOrder: 7 })
    .onConflictDoUpdate({
      target: schema.themes.id,
      set: { name: "Christmas Cat", ...PAID, isActive: false, sortOrder: 7 },
    });

  const telegramId = BigInt(SEED_OWNER_TELEGRAM_ID!);
  await db
    .insert(schema.users)
    // can_dm: the old site already messaged this chat, so the bot is known to be allowed.
    .values({ telegramId, name: "Samnang", canDm: true })
    .onConflictDoNothing({ target: schema.users.telegramId });
  const owner = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.telegramId, telegramId),
  });
  if (!owner) throw new Error("Owner user missing after insert");

  const inserted = await db
    .insert(schema.invites)
    .values({
      slug: HOME_INVITE_SLUG,
      linkCode: newLinkCode(),
      creatorId: owner.id,
      themeId: "kitten-soft",
      recipientName: SEED_RECIPIENT_NAME ?? "your date",
      question: "will you have *dinner* with me?",
      imageUrl: "/pasted-1780506636030-0.png",
      planPlace: "mauu steak",
      planActivity: "steakhouse",
      planMapUrl: "https://maps.app.goo.gl/2UQ6SB6ctfqXjzBc7",
      planPhotos: [
        { url: "/pasted-1780505948966-1.png", alt: "maw! restaurant exterior" },
        { url: "/pasted-1780505892491-0.png", alt: "maw! neon sign", caption: "the vibe ✦" },
        { url: "/pasted-1780505849218-0.png", alt: "signature steak at maw!", caption: "the steak ✦" },
      ],
      timezone: "Asia/Phnom_Penh",
      allowCustomTime: true,
    })
    .onConflictDoNothing({ target: schema.invites.slug })
    .returning({ slug: schema.invites.slug });

  console.log(
    inserted.length > 0
      ? `Seeded invite /i/${HOME_INVITE_SLUG}`
      : `Invite /i/${HOME_INVITE_SLUG} already exists; left unchanged`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => client.end());
