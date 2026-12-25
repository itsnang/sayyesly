// Detects social-app in-app WebViews where Telegram OIDC login cookies/redirects
// often expire or fail to return to the originating tab.

const IN_APP_WEBVIEW_RE = /TikTok|BytedanceWebview|musical_ly|Instagram|FBAN|FBAV|FB_IAB|Messenger|\bLine\//i;

/** Whether `userAgent` is a known TikTok/Instagram/Facebook/Messenger/Line in-app browser. */
export function isInAppWebView(userAgent: string): boolean {
  return IN_APP_WEBVIEW_RE.test(userAgent);
}
