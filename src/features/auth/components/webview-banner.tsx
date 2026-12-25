"use client";

import { useSyncExternalStore } from "react";
import { Note } from "@/components/shared/ui";
import { isInAppWebView } from "../utils/webview";

const subscribe = () => () => {};
const getSnapshot = () => (typeof navigator !== "undefined" ? isInAppWebView(navigator.userAgent) : false);
const getServerSnapshot = () => false;

/**
 * Shown on /login when opened inside TikTok, Instagram, Facebook, Messenger, or
 * Line's in-app browser, where Telegram OIDC cookies often expire mid-redirect.
 */
export function WebViewBanner() {
  const inApp = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!inApp) return null;

  return (
    <Note tone="warn" className="mt-6">
      <p>
        <b className="font-semibold">Opening inside an app?</b> Tap <b className="font-semibold">··· → Open in Safari/Chrome</b> so Telegram
        login doesn&apos;t expire.
      </p>
    </Note>
  );
}
