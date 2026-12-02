import type { Env } from "./env";
import { errorResponse } from "./respond";

/** `PREVIEW_ORIGIN` is an optional, non-secret var (for example https://<branch>.moolresha-web.pages.dev). */
export type OriginEnv = Env & { PREVIEW_ORIGIN?: string };

/**
 * The set of origins allowed to call write endpoints. `moolresha.in` became the canonical
 * domain on 1 Dec 2026 (`moolresha.com`/`www` now 301-redirect to it, see Cloudflare Redirect
 * Rules on the `.com` zone); `.com` stays listed here too since the redirect only covers
 * browser navigation, not direct API calls, and because reverting the redirect should not
 * require a code change. All four (apex + www, both TLDs) are Cloudflare Pages custom domains
 * on the same project.
 */
export const ALLOWED_ORIGINS = (env: OriginEnv): Set<string> =>
  new Set(
    [
      "https://moolresha.in",
      "https://www.moolresha.in",
      "https://moolresha.com",
      "https://www.moolresha.com",
      env.PREVIEW_ORIGIN,
    ].filter((o): o is string => typeof o === "string" && o.length > 0),
  );

/** Returns a 403 `origin_not_allowed` response when the Origin header is missing or not allowed, else null. */
export function checkOrigin(req: Request, env: OriginEnv): Response | null {
  const origin = req.headers.get("Origin");
  if (origin && ALLOWED_ORIGINS(env).has(origin)) return null;
  return errorResponse(403, "origin_not_allowed");
}
