"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Note } from "@/components/shared/ui";
import type { EnumValue } from "@/lib/enums";
import { GUEST_DRAFT_QUERY_PARAM, readStoredDraftToken } from "@/lib/guest-draft-url";
import { buildAndroidBrowserIntentUrl, buildWebViewRescueUrl, isAndroidUserAgent, isInAppWebView } from "../utils/webview";

const CopyState = { Idle: "idle", Copied: "copied", Failed: "failed" } as const;
type CopyState = EnumValue<typeof CopyState>;

const subscribe = () => () => {};
const getInAppSnapshot = () => (typeof navigator !== "undefined" ? isInAppWebView(navigator.userAgent) : false);
const getAndroidSnapshot = () => (typeof navigator !== "undefined" ? isAndroidUserAgent(navigator.userAgent) : false);
const getHrefSnapshot = () => (typeof window !== "undefined" ? window.location.href : "");
const getBoolServerSnapshot = () => false;
const getHrefServerSnapshot = () => "";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Restricted social WebViews sometimes disallow navigator.clipboard.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Shown on /login when opened inside TikTok, Instagram, Facebook, Messenger, or
 * Line's in-app browser, where Telegram OIDC cookies often expire mid-redirect.
 * Copies/opens the full current URL including `?draft=...` so escaping never loses work.
 */
export function WebViewBanner({ draft = null }: { draft?: string | null | undefined }) {
  const inApp = useSyncExternalStore(subscribe, getInAppSnapshot, getBoolServerSnapshot);
  const isAndroid = useSyncExternalStore(subscribe, getAndroidSnapshot, getBoolServerSnapshot);
  const currentHref = useSyncExternalStore(subscribe, getHrefSnapshot, getHrefServerSnapshot);
  const [copyState, setCopyState] = useState<CopyState>(CopyState.Idle);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!inApp) return null;

  const fallbackDraft = draft ?? readStoredDraftToken();
  const rescueUrl = currentHref ? buildWebViewRescueUrl(currentHref, fallbackDraft) : "";
  const hasDraft = rescueUrl.includes(`${GUEST_DRAFT_QUERY_PARAM}=`);
  const androidIntentUrl = isAndroid && rescueUrl ? buildAndroidBrowserIntentUrl(rescueUrl) : null;

  async function handleCopy() {
    if (!rescueUrl) return;
    const ok = await copyText(rescueUrl);
    setCopyState(ok ? CopyState.Copied : CopyState.Failed);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState(CopyState.Idle), 2600);
  }

  return (
    <Note tone="warn" className="mt-6">
      <p>
        <b className="font-semibold">Using an in-app browser?</b> Open this link in Safari or Chrome so Telegram login doesn&apos;t expire.
        {hasDraft ? " Your draft stays saved in the link." : ""}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[5px] border-[1.5px] border-amber-900/70 bg-amber-950 px-3 py-1.5 text-[13px] font-medium text-amber-50 transition hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
        >
          {copyState === CopyState.Copied ? "Copied. Paste in Safari or Chrome" : "Copy link for Safari or Chrome"}
        </button>
        {androidIntentUrl && (
          <a
            href={androidIntentUrl}
            className="inline-flex min-h-9 items-center justify-center rounded-[5px] border border-amber-900/40 bg-white px-3 py-1.5 text-[13px] font-medium text-amber-950 transition hover:border-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
          >
            Open in browser ↗
          </a>
        )}
      </div>
      {copyState === CopyState.Failed && (
        <p className="mt-2 text-[12.5px] text-amber-900">
          Tap <b className="font-semibold">···</b> in the corner menu and choose <b className="font-semibold">Open in Safari or Chrome</b>.
        </p>
      )}
    </Note>
  );
}
