import Link from "next/link";
import { Wordmark } from "@/components/shared/studio";
import { CtaLocation } from "@/lib/analytics/events";
import { trackClick } from "@/lib/analytics/track";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 text-[13px] sm:px-8 sm:py-4 sm:text-[14px] lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Sections" className="hidden gap-4 whitespace-nowrap text-muted lg:flex xl:gap-6">
          <a href="#how" className="hover:text-ink">
            How it goes
          </a>
          <a href="#studio" className="hover:text-ink">
            Studio
          </a>
          <a href="#themes" className="hover:text-ink">
            Themes
          </a>
          <a href="#pricing" className="hover:text-ink">
            Pricing
          </a>
          <a href="#faq" className="hover:text-ink">
            FAQ
          </a>
          <Link href="/booth" className="hover:text-ink">
            Photobooth
          </Link>
        </nav>
        <Link href="/" aria-label="sayyesly, home" className="shrink-0 lg:col-start-2 lg:justify-self-center">
          <Wordmark className="h-8 w-auto sm:h-11" />
        </Link>
        <div className="flex items-center justify-end gap-2.5 whitespace-nowrap sm:gap-4 lg:col-start-3">
          <Link href="/booth" className="inline-block py-2 text-muted hover:text-ink lg:hidden">
            Photobooth
          </Link>
          <Link href="/login" className="inline-block py-2 text-muted hover:text-ink">
            Log in
          </Link>
          <Link
            href="/dashboard/invites/new"
            {...trackClick("make_invite_clicked", { location: CtaLocation.Nav })}
            className="rounded-[6px] border-[1.5px] border-ink px-4 py-1.5 text-ink transition hover:bg-ink hover:text-canvas max-sm:px-2.5 max-sm:text-[13px]"
          >
            Make an invite
          </Link>
        </div>
      </div>
    </header>
  );
}
