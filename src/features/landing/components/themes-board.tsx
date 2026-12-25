import Image from "next/image";
import Link from "next/link";
import { Heart, Sparkle, Star } from "@/components/shared/doodles";
import { Tape } from "@/components/shared/studio";
import { SalePrice } from "@/components/shared/ui";
import { isOnSale, percentOff } from "@/lib/format";
import type { ReactNode } from "react";
import type { LandingThemePrices } from "../server/theme-prices";
import { ThemesMotion } from "./themes-motion";

function Polaroid({
  src,
  alt,
  caption,
  price,
  note,
  href,
  stamp,
  className,
}: {
  src: string;
  alt: string;
  caption: string;
  price: ReactNode;
  /** One line on what the Theme looks like. */
  note: string;
  href: string;
  /** A rubber-stamp word in the photo's corner, e.g. "new". */
  stamp?: string;
  className: string;
}) {
  return (
    <Link
      href={href}
      data-deal=""
      data-lift=""
      className={`group relative block w-[250px] bg-card p-3 pb-4 shadow-[0_16px_30px_-16px_rgba(60,30,20,0.45)] motion-reduce:transition-transform motion-reduce:hover:rotate-0 ${className}`}
    >
      <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
      <span className="relative block aspect-square overflow-hidden bg-surface">
        <Image src={src} alt={alt} fill sizes="250px" className="object-cover object-[50%_32%]" />
        {stamp && (
          <span data-stamp="" className="absolute top-2.5 right-2.5 rotate-[-8deg] rounded-[4px] border-[1.5px] border-rose bg-card/85 px-1.5 py-0.5 font-mono text-[11px] tracking-[0.12em] text-rose uppercase">
            {stamp}
          </span>
        )}
      </span>
      <span className="mt-3 flex items-baseline justify-between font-mono text-[13px] text-ink">
        {caption}
        <span className="text-muted">{price}</span>
      </span>
      <span className="mt-1 block text-[13px] leading-snug text-muted">{note}</span>
      <span className="mt-2 block font-mono text-[11.5px] text-muted group-hover:text-ink">try it →</span>
    </Link>
  );
}

export function ThemesBoard({ prices }: { prices: LandingThemePrices }) {
  const loveNotesPrice = prices["love-notes"];
  const christmasPrice = prices["christmas-cat"];
  const envelopePrice = prices.envelope;
  const binderPrice = prices.binder;

  return (
    <section id="themes" aria-labelledby="themes-title" className="mx-auto mt-28 max-w-6xl scroll-mt-24 px-5 sm:mt-36 sm:px-8">
      <div className="text-center">
        <h2 id="themes-title" className="font-display text-[clamp(30px,4vw,44px)] leading-tight text-ink">
          Pick a mood
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">
          A Theme is the look and the personality. The question, the plan and the answer work the same in all of them.
        </p>
      </div>

      <ThemesMotion>
      <div className="relative mt-14 flex flex-wrap items-start justify-center gap-x-10 gap-y-14">
        {loveNotesPrice !== undefined && (
          <Polaroid
            src="/themes/love-notes.png"
            alt="the Love Notes Theme: a burgundy wax-sealed Valentine love letter"
            caption="love notes"
            price={<SalePrice price={loveNotesPrice} />}
            note="Burgundy wax-sealed love letter with your question, a song and a keepsake card."
            href="/demo?theme=love-notes"
            stamp={isOnSale(loveNotesPrice) ? `${percentOff(loveNotesPrice)}% off` : "valentine"}
            className="-rotate-2"
          />
        )}
        {christmasPrice !== undefined && (
          <Polaroid
            src="/themes/christmas-cat.png"
            alt="the Christmas Cat Theme: a snowy holiday kitten in a Santa hat"
            caption="christmas cat"
            price={<SalePrice price={christmasPrice} />}
            note="Snowy holiday card with a kitten in a Santa hat and a cozy plan."
            href="/demo?theme=christmas-cat"
            stamp={isOnSale(christmasPrice) ? `${percentOff(christmasPrice)}% off` : "holiday"}
            className="rotate-1 sm:mt-2"
          />
        )}
        <Polaroid
          src="/landing/step-ask.png"
          alt="the Kitten Soft Theme"
          caption="kitten soft"
          price="free"
          note="Pink grid paper, a kitten with flowers and your words in marker."
          href="/demo?theme=kitten-soft"
          className="rotate-2 sm:mt-4"
        />
        {envelopePrice !== undefined && (
          // The sealed envelope on top of a second photo of the opened letter, like a small stack.
          <div className="relative mt-4 sm:mr-20">
            <div
              aria-hidden="true"
              data-deal=""
              className="absolute inset-x-0 top-0 translate-x-24 translate-y-6 rotate-[9deg] bg-card p-3 shadow-[0_16px_30px_-16px_rgba(60,30,20,0.45)] max-sm:translate-x-3 max-sm:translate-y-10"
            >
              <span className="relative block aspect-square overflow-hidden bg-surface">
                <Image src="/landing/envelope-letter.png" alt="" fill sizes="250px" className="object-cover object-top" />
              </span>
            </div>
            <Polaroid
              src="/landing/envelope-card.png"
              alt="the Envelope Theme: a sealed envelope that opens into a letter"
              caption="envelope"
              price={<SalePrice price={envelopePrice} />}
              note="A sealed envelope that opens into a handwritten letter with your plan."
              href="/demo?theme=envelope"
              stamp={isOnSale(envelopePrice) ? `${percentOff(envelopePrice)}% off` : "new"}
              className="-rotate-2"
            />
          </div>
        )}
        {binderPrice !== undefined && (
          <Polaroid
            src="/landing/binder-card.png"
            alt="the Binder Theme: a tabbed notebook for a multi-stop day"
            caption="binder"
            price={<SalePrice price={binderPrice} />}
            note="A tabbed notebook that walks through your day, chapter by chapter."
            href="/demo?theme=binder"
            stamp={isOnSale(binderPrice) ? `${percentOff(binderPrice)}% off` : "chapters"}
            className="rotate-2 sm:mt-2"
          />
        )}

        {/* sticky note */}
        <div data-sticky="" className="relative w-[230px] rotate-[1.5deg] bg-[#fbe99a] p-5 pt-6 shadow-[0_14px_26px_-16px_rgba(60,30,20,0.45)] sm:mt-4">
          <p className="font-mono text-[12px] tracking-[0.06em] text-ink uppercase">every Theme comes with</p>
          <ul className="mt-3 space-y-2 text-[14px] leading-snug text-ink">
            {["your plan & up to 3 photos", "a song of your choice ♪", "a calendar in your time zone", "add to calendar & story card", "the Telegram ping"].map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden="true" className="text-rose">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 font-mono text-[11.5px] leading-snug text-ink/70">paid Themes: pay once with any KHQR banking app</p>
        </div>

        <Star aria-hidden data-pop="" className="absolute top-0 left-[12%] size-6 fill-sun text-ink max-md:hidden" />
        <Sparkle aria-hidden data-pop="" className="absolute right-[10%] bottom-4 size-7 text-ink max-md:hidden" />
        <Heart aria-hidden data-pop="" className="absolute bottom-0 left-[20%] size-5 text-rose max-md:hidden" />
      </div>
      </ThemesMotion>
    </section>
  );
}
