/**
 * Where the app thinks it lives.
 *
 * Vercel gives the production URL at build time, so an email can link to the
 * real deployment without a hard-coded host in the code. The local fallback is
 * only for development.
 */

export function siteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

  return configured.replace(/\/$/, "");
}
