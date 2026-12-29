import Link from "next/link";
import { ArrowIcon, Wordmark } from "@/components/shared/studio";

export type BoothHeaderProps = {
  readonly backHref?: string | undefined;
  readonly backLabel?: string | undefined;
  readonly badgeLabel?: string | undefined;
};

export function BoothHeader({ backHref, backLabel, badgeLabel }: BoothHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#d9ceb9]/75 bg-[#f3efe0]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link href="/" aria-label="sayyesly, home" className="shrink-0">
            <Wordmark className="h-7 w-auto sm:h-8" />
          </Link>
          <span className="hidden truncate rounded-full border border-[#cfc1a5] bg-[#faf6ea] px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.06em] text-[#6a553c] uppercase sm:inline-block">
            {badgeLabel ?? "Café Photobooth"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 rounded-[7px] border-[1.5px] border-[#3c2716] bg-[#faf6ea] px-3 py-1.5 text-[12.5px] font-medium text-[#2b1b0f] transition hover:bg-[#3c2716] hover:text-[#faf6ea]"
            >
              <span aria-hidden="true">←</span>
              <span>{backLabel ?? "Back to invite"}</span>
            </Link>
          ) : (
            <Link
              href="/dashboard/invites/new"
              className="inline-flex items-center gap-1.5 rounded-[7px] border-[1.5px] border-[#3c2716] bg-[#faf6ea] px-3 py-1.5 text-[12.5px] font-medium text-[#2b1b0f] transition hover:bg-[#3c2716] hover:text-[#faf6ea]"
            >
              <span>Make an invite</span>
              <ArrowIcon className="size-3" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
