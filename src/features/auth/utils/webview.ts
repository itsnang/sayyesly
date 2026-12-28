import { extractDraftFromPath, GUEST_DRAFT_QUERY_PARAM, isPlausibleDraftToken } from "@/lib/guest-draft-url";

// Detects social-app in-app WebViews where Telegram OIDC login cookies/redirects
// often expire or fail to return to the originating tab.

const IN_APP_WEBVIEW_RE = /TikTok|BytedanceWebview|musical_ly|Instagram|FBAN|FBAV|FB_IAB|Messenger|\bLine\//i;
const ANDROID_UA_RE = /\bAndroid\b/i;

/** Whether `userAgent` is a known TikTok/Instagram/Facebook/Messenger/Line in-app browser. */
export function isInAppWebView(userAgent: string): boolean {
  return IN_APP_WEBVIEW_RE.test(userAgent);
}

/** Whether `userAgent` is an Android browser/WebView (where `intent://` escape links work). */
export function isAndroidUserAgent(userAgent: string): boolean {
  return ANDROID_UA_RE.test(userAgent);
}

/**
 * Returns the full external-browser rescue URL for `currentUrl`, preserving any
 * existing `?draft=...` (whether top-level, inside `?next=...`, or from
 * `fallbackDraft` such as `localStorage`) so escaping a WebView never wipes a draft.
 */
export function buildWebViewRescueUrl(currentUrl: string, fallbackDraft?: string | null): string {
  let url: URL;
  try {
    url = new URL(currentUrl);
  } catch {
    return currentUrl;
  }

  const topLevelDraft = url.searchParams.get(GUEST_DRAFT_QUERY_PARAM);
  const nextDraft = extractDraftFromPath(url.searchParams.get("next"));
  const resolvedDraft = isPlausibleDraftToken(topLevelDraft)
    ? topLevelDraft
    : nextDraft ?? (isPlausibleDraftToken(fallbackDraft) ? fallbackDraft : null);

  if (resolvedDraft && !isPlausibleDraftToken(topLevelDraft)) {
    url.searchParams.set(GUEST_DRAFT_QUERY_PARAM, resolvedDraft);
  }

  return url.toString();
}

/**
 * Builds an Android browsable `intent://` URL that hands `rescueUrl` off to the
 * device's external browser (Chrome/default) while preserving `?next=` and `?draft=`.
 */
export function buildAndroidBrowserIntentUrl(rescueUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(rescueUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const scheme = url.protocol.slice(0, -1);
  // Strip `url.hash` so a crafted `#Intent;...` fragment cannot inject directives
  // into Android's `intent://` URI parser or break intent syntax.
  const target = `${url.host}${url.pathname}${url.search}`;
  return `intent://${target}#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
}
