import Link from "next/link";
import { ArrowIcon, Wordmark } from "@/components/shared/studio";

export function BoothHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#d9c7ad]/80 bg-[#f6efe3]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" aria-label="sayyesly, home" className="shrink-0">
            <Wordmark className="h-8 w-auto sm:h-9" />
          </Link>
          <span className="hidden rounded-full border border-[#d6c2a5] bg-[#fdf8ef] px-2.5 py-0.5 font-mono text-[11px] tracking-[0.06em] text-[#6d5841] uppercase sm:inline-block">
            Café Photobooth
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          <span className="hidden text-[12px] text-[#7a6855] md:inline">
            Stays in your browser · nothing uploaded
          </span>
          <Link
            href="/dashboard/invites/new"
            className="inline-flex items-center gap-1.5 rounded-[7px] border-[1.5px] border-[#3d291a] bg-[#fffdf8] px-3 py-1.5 text-[13px] font-medium text-[#2b1d12] transition hover:bg-[#3d291a] hover:text-[#fdf7ec]"
          >
            <span>Make an invite</span>
            <ArrowIcon className="size-3" />
          </Link>
        </div>
      </div>
    </header>
  );
}
