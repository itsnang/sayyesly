/**
 * Allows bypassing Telegram login strictly in local `next dev` (never in
 * `production`, `test`, or any Vercel deployment environment).
 */
export function isDevAuthBypassEnabled(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
): boolean {
  return nodeEnv === "development" && !vercelEnv;
}
