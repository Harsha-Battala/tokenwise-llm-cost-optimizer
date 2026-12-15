/**
 * Request helpers shared by the routes that take a JSON body.
 *
 * Both routes read a bounded body and key their rate limit on the address
 * Vercel sets itself. Keeping the rules here means the intake, the save and the
 * lead endpoint cannot disagree about what counts as a body or an address.
 */

function firstIp(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim();
  return first || null;
}

/**
 * Vercel sets `x-vercel-forwarded-for` and `x-real-ip` itself, so a caller
 * cannot choose them. The raw `x-forwarded-for` is only read off Vercel, where
 * it is a convenience rather than a guarantee: the per-IP limit slows one
 * visitor down, and the daily counters are the actual ceiling.
 */
export function clientIp(request: Request): string {
  const platform =
    firstIp(request.headers.get("x-vercel-forwarded-for")) ??
    firstIp(request.headers.get("x-real-ip"));
  if (platform) return platform;
  if (process.env.VERCEL === "1") return "unknown";
  return firstIp(request.headers.get("x-forwarded-for")) ?? "unknown";
}

/**
 * Reads the body with a byte ceiling, before parsing. Content-Length is only a
 * hint, so the stream itself is counted; a body past the cap is cancelled
 * rather than buffered. Returns null when the body is too large, and an empty
 * string when the stream fails, so the caller can treat both as a bad request.
 */
export async function readBody(
  request: Request,
  maxBytes: number,
): Promise<string | null> {
  const declared = request.headers.get("content-length");
  if (declared !== null && Number(declared) > maxBytes) return null;

  if (!request.body) {
    const text = await request.text();
    return new TextEncoder().encode(text).byteLength > maxBytes ? null : text;
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return "";
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}
