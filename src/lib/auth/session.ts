import "server-only";
import { eq } from "drizzle-orm";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { env, requireEnv } from "@/env";
import { db } from "@/lib/db";
import { users, type User } from "@/lib/db/schema";
import { isDevAuthBypassEnabled } from "./dev-bypass";
import { SESSION_COOKIE } from "./session-cookie";

export { SESSION_COOKIE };
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const DEV_BYPASS_TELEGRAM_ID = BigInt(999_000_001);

function secretKey(): Uint8Array {
  return new TextEncoder().encode(requireEnv("SESSION_SECRET"));
}

/** Signs a stateless session for the user and sets it as an httpOnly cookie. */
export async function createSession(userId: string): Promise<void> {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey());

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

async function readSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !env.SESSION_SECRET) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

async function getOrCreateDevUser(): Promise<User | null> {
  if (!isDevAuthBypassEnabled()) return null;
  const existing = await db.query.users.findFirst({ where: eq(users.telegramId, DEV_BYPASS_TELEGRAM_ID) });
  if (existing) return existing;
  const [created] = await db
    .insert(users)
    .values({
      telegramId: DEV_BYPASS_TELEGRAM_ID,
      name: "Dev Creator",
      username: "dev",
      canDm: true,
      testerSince: new Date(),
    })
    .onConflictDoNothing()
    .returning();
  if (created) return created;
  return (await db.query.users.findFirst({ where: eq(users.telegramId, DEV_BYPASS_TELEGRAM_ID) })) ?? null;
}

/** The logged-in Creator, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const userId = await readSessionUserId();
  if (userId) {
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (user) return user;
  }
  if (isDevAuthBypassEnabled()) {
    return getOrCreateDevUser();
  }
  return null;
});

/** The logged-in Creator; redirects to /login when there is none. */
export async function requireUser(next = "/dashboard"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Only same-site paths are allowed as post-login destinations (no open redirects). */
export { safeNextPath } from "./next-path";
