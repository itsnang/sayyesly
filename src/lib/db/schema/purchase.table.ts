import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { enumValues, PurchaseStatus } from "../../enums";
import { themes } from "./theme.table";
import { users } from "./user.table";

export const purchaseStatusEnum = pgEnum("purchase_status", enumValues(PurchaseStatus));

// One attempt to buy a Paid theme or a Bundle, mapped one-to-one to a CutLuy payment.
// `amountCents` is copied from the Theme or Bundle on the server when the attempt starts.
export const purchases = pgTable(
  "purchases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    themeId: text("theme_id").references(() => themes.id, { onDelete: "restrict" }),
    bundleId: text("bundle_id"),
    amountCents: integer("amount_cents").notNull(),
    status: purchaseStatusEnum("status").notNull().default(PurchaseStatus.Pending),
    cutluyPaymentId: text("cutluy_payment_id").unique(),
    qrString: text("qr_string"),
    checkoutUrl: text("checkout_url"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("purchases_user_theme_idx").on(t.userId, t.themeId),
    index("purchases_user_bundle_idx").on(t.userId, t.bundleId),
    // A Creator owns a Theme through at most one paid direct Purchase
    uniqueIndex("purchases_one_paid_per_theme")
      .on(t.userId, t.themeId)
      .where(sql`${t.status} = 'paid'`),
    // A Creator buys a Bundle at most once as a paid Purchase
    uniqueIndex("purchases_one_paid_per_bundle")
      .on(t.userId, t.bundleId)
      .where(sql`${t.status} = 'paid' AND ${t.bundleId} IS NOT NULL`),
    // Every Purchase targets either a single Theme or a Bundle, never both or neither.
    check(
      "purchases_exactly_one_target",
      sql`(${t.themeId} IS NOT NULL AND ${t.bundleId} IS NULL) OR (${t.themeId} IS NULL AND ${t.bundleId} IS NOT NULL)`,
    ),
  ],
);

export type Purchase = typeof purchases.$inferSelect;
export type NewPurchase = typeof purchases.$inferInsert;
