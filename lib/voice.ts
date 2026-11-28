/**
 * The voice agent's token endpoint.
 *
 * There is no server behind this site — it is a static export — so the browser
 * cannot mint a LiveKit credential itself. `token-server.service` on the VPS
 * does it, and nginx proxies `/api/` to it on the site's own origin. Same
 * origin matters: a cross-origin request would carry an `Origin` header, and
 * token_server.py rejects every origin outside its own allowlist with 403.
 *
 * The URL is NEXT_PUBLIC_ and therefore inlined at BUILD time. Changing it
 * requires a rebuild, not a restart.
 */
const TOKEN_URL = process.env.NEXT_PUBLIC_LIVEKIT_TOKEN_URL;

/**
 * False when the env var is unset, so the card can decline to render at all
 * rather than presenting a call button that fetches from `undefined`. Same
 * contract as CONTACT_CONFIGURED in lib/contact.ts: degrade by disappearing,
 * never by failing silently under a control that looks live.
 */
export const VOICE_CONFIGURED = Boolean(TOKEN_URL);

/**
 * Why a failure is a KEY and not a sentence: the same four outcomes have to
 * read in Arabic on the Arabic page, and this file should not know either
 * language. The card looks the key up in the dictionary, exactly as
 * lib/contact.ts's `validate()` does for the coupon.
 */
export type VoiceFailure = "busy" | "mic" | "failed";

export class VoiceError extends Error {
  constructor(readonly key: VoiceFailure) {
    super(key);
    this.name = "VoiceError";
  }
}

export type VoiceGrant = { token: string; url: string };

/**
 * Ask the token server for a short-lived credential.
 *
 * The JWT is good for five minutes and the server rate-limits by IP, so a
 * refused request is a normal outcome rather than an exception to hide: 429 is
 * reported as `busy` and reads as "try again later", not as a broken site.
 */
export async function mintVoiceGrant(signal?: AbortSignal): Promise<VoiceGrant> {
  if (!TOKEN_URL) throw new VoiceError("failed");

  let response: Response;
  try {
    response = await fetch(TOKEN_URL, { signal, cache: "no-store" });
  } catch {
    /* Network down, DNS, or the visitor navigated away mid-request. */
    throw new VoiceError("failed");
  }

  if (response.status === 429) throw new VoiceError("busy");
  if (!response.ok) throw new VoiceError("failed");

  const grant = (await response.json()) as Partial<VoiceGrant>;
  if (!grant.token || !grant.url) throw new VoiceError("failed");

  return { token: grant.token, url: grant.url };
}

/**
 * Elapsed call time as mm:ss.
 *
 * Kept here rather than in the component because it is the one piece of the
 * card that is pure. Hours are deliberately not handled: the agent's sessions
 * are minutes long, and a clock that can read "1:03:20" would need a wider
 * plate for a case that does not occur.
 */
export function formatElapsed(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(safe / 60)).padStart(2, "0");
  const ss = String(safe % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
