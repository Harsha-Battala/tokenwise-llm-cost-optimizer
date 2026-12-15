/**
 * Supabase REST access for the server.
 *
 * One place decides whether the database is configured and how a request is
 * made, so reports, leads and the intake counters cannot drift apart. The
 * service key is server-only; nothing here is ever imported by a client
 * component.
 */

const TIMEOUT_MS = 4000;

export class SupabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseError";
  }
}

export function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function supabaseConfigured(): boolean {
  return supabaseConfig() !== null;
}

/** A REST call with a hard timeout, so a stalled database cannot hold a route. */
export async function supabase(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const settings = supabaseConfig();
  if (!settings) throw new SupabaseError("Supabase is not configured.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    return await fetch(`${settings.url}${path}`, {
      ...init,
      headers: {
        apikey: settings.key,
        Authorization: `Bearer ${settings.key}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
      cache: "no-store",
    });
  } catch {
    throw new SupabaseError("The database did not answer.");
  } finally {
    clearTimeout(timer);
  }
}
