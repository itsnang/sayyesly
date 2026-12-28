"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Arrow, Heart, Sparkle, Squiggle } from "@/components/shared/doodles";
import { ArrowIcon } from "@/components/shared/studio";
import { cx } from "@/components/shared/ui";
import { useLocale } from "@/lib/i18n";
import { undrawn, whenSeen } from "./motion-kit";

gsap.registerPlugin(useGSAP);

// Shown with the Envelope Theme, a real invite start to finish.
const STEP_MEDIA = [
  { src: "/landing/envelope-sealed.png", position: "50% 45%" },
  { src: "/landing/envelope-letter.png", position: "50% 0%" },
  { src: "/landing/envelope-time.png", position: "50% 30%" },
  { src: "/landing/envelope-yes.png", position: "50% 35%" },
] as const;

const ADVANCE_MS = 4500;
const SWIPE_PX = 40;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * What the Recipient sees, one step at a time. It starts playing once it's in
 * view; each step change is a little show (the phone springs up, the number
 * rolls, the title types itself, the note redraws). Arrows, pause, and a swipe
 * on phones move it by hand. With "reduce motion" on it's a plain crossfade.
 */
export function HowItGoes() {
  const { locale, isKhmer, t } = useLocale();
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const swipeFrom = useRef<number | null>(null);

  const steps = t.howItGoes.steps;

  useEffect(() => (root.current ? whenSeen(root.current, () => setSeen(true), 0.4) : undefined), []);

  useEffect(() => {
    if (!playing || !seen) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % STEP_MEDIA.length), ADVANCE_MS);
    return () => clearInterval(id);
  }, [playing, seen]);

  // The show for each step, and the Song sticker's equalizer while the section is on screen.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current;
        if (!el || !seen) return;
        const q = gsap.utils.selector(el);
        const phone = q(`[data-step-phone="${index}"]`);
        const stepTitle = steps[index]!.title;
        gsap.fromTo(phone, { y: 110, rotation: 7, scale: 0.9 }, { y: 0, rotation: 0, scale: 1, duration: 0.8, ease: "back.out(1.6)" });
        if (isKhmer) {
          gsap.fromTo(q("[data-step-title]"), { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" });
          gsap.fromTo(q("[data-step-note]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: 0.25, ease: "power2.out" });
        } else {
          gsap.fromTo(q("[data-step-title]"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.55, ease: `steps(${stepTitle.length})` });
          gsap.fromTo(q("[data-step-note]"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.7, delay: 0.3, ease: "steps(20)" });
        }
        gsap.fromTo(q("[data-step-body]"), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, delay: 0.2, ease: "power3.out" });
        const strokes = undrawn(q("[data-step-doodle]"));
        gsap.to(strokes, { strokeDashoffset: 0, duration: 0.7, delay: 0.35, ease: "power2.inOut", stagger: 0.08 });
      });
    },
    { scope: root, dependencies: [index, seen, locale] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!seen) return;
        for (const bar of gsap.utils.toArray<HTMLElement>("[data-eq] > span", root.current)) {
          gsap.fromTo(bar, { scaleY: 0.25 }, { scaleY: 1, transformOrigin: "50% 100%", duration: gsap.utils.random(0.25, 0.5), ease: "sine.inOut", yoyo: true, repeat: -1 });
        }
        gsap.to("[data-song-sticker]", { rotation: "+=6", y: "-=6", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    },
    { scope: root, dependencies: [seen] },
  );

  const step = steps[index]!;
  const go = (delta: number) => {
    setPlaying(false);
    setIndex((i) => (i + delta + STEP_MEDIA.length) % STEP_MEDIA.length);
  };

  // Phones: a sideways swipe on the stage moves a step.
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") swipeFrom.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeFrom.current === null) return;
    const dx = e.clientX - swipeFrom.current;
    swipeFrom.current = null;
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
  };

  return (
    <section
      ref={root}
      id="how"
      aria-labelledby="how-title"
      className={cx("mx-auto mt-24 max-w-6xl scroll-mt-24 px-5 sm:mt-32 sm:px-8", isKhmer && "font-[family-name:var(--font-khmer)]")}
    >
      <div className="grid items-center gap-10 lg:grid-cols-[280px_1fr] lg:gap-16">
        <div>
          <h2
            id="how-title"
            className={cx(
              "text-[15px] font-semibold text-ink",
              isKhmer ? "tracking-normal normal-case" : "tracking-[0.02em] uppercase",
            )}
          >
            {t.howItGoes.heading}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink">{t.howItGoes.subtitle}</p>

          {/* The number rolls to the step like an odometer; the text beside it is what's announced. */}
          <p className="mt-10 flex items-baseline font-serif text-[40px] leading-none text-ink">
            <span aria-hidden="true" className="inline-block h-[40px] overflow-hidden">
              <span
                className="block transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none"
                style={{ transform: `translateY(-${index * 40}px)` }}
              >
                {STEP_MEDIA.map((_, i) => (
                  <span key={i} className="block h-[40px]">
                    {pad(i + 1)}
                  </span>
                ))}
              </span>
            </span>
            <span className="text-[20px] text-muted" aria-hidden="true">
              /{pad(STEP_MEDIA.length)}
            </span>
            <span className="sr-only" aria-live="polite">
              {t.howItGoes.stepAnnouncementPrefix} {index + 1} {t.howItGoes.stepAnnouncementOf} {STEP_MEDIA.length}: {step.title}
            </span>
          </p>
          <h3
            data-step-title=""
            className={cx(
              "mt-3 text-[20px] font-semibold text-ink",
              isKhmer ? "leading-snug tracking-normal normal-case" : "tracking-[0.01em] uppercase",
            )}
          >
            {step.title}
          </h3>
          <p data-step-body="" className="mt-2 min-h-[72px] text-[15px] leading-relaxed text-ink">
            {step.body}
          </p>

          <div className="mt-5 flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-label={t.howItGoes.prevStepAria} className="grid size-8 place-items-center rounded-[5px] bg-ink text-canvas">
              <ArrowIcon direction="left" className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t.howItGoes.pauseAria : t.howItGoes.playAria}
              className="grid size-8 place-items-center rounded-[5px] border-[1.5px] border-ink text-ink"
            >
              {playing ? (
                <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
                  <rect x="2" y="1.5" width="2.6" height="9" rx="1" />
                  <rect x="7.4" y="1.5" width="2.6" height="9" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
                  <path d="M3 1.8v8.4c0 .5.5.8.9.5l6.3-4.2c.4-.2.4-.8 0-1L3.9 1.3C3.5 1 3 1.3 3 1.8z" />
                </svg>
              )}
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t.howItGoes.nextStepAria} className="grid size-8 place-items-center rounded-[5px] bg-ink text-canvas">
              <ArrowIcon className="size-3" />
            </button>
          </div>
        </div>

        {/* A thick-framed stage, like a game screen, with the real invite on it */}
        <div
          className="diary-paper relative touch-pan-y overflow-hidden rounded-[22px] border-[3px] border-ink"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeFrom.current = null)}
        >
          <div className="relative mx-auto flex h-[440px] max-w-[520px] items-end justify-center pt-8 sm:h-[480px]">
            {STEP_MEDIA.map((s, i) => (
              <span
                key={s.src}
                className={`absolute bottom-[-30px] w-[250px] transition-opacity duration-500 sm:w-[270px] ${i === index ? "opacity-100" : "opacity-0"}`}
              >
                <span data-step-phone={i} className="block rounded-t-[34px] border-[1.5px] border-b-0 border-ink bg-card p-[7px] pb-0">
                  <span className="relative block aspect-[390/780] overflow-hidden rounded-t-[27px]">
                    <Image src={s.src} alt="" fill sizes="270px" className="object-cover" style={{ objectPosition: s.position }} />
                  </span>
                </span>
              </span>
            ))}
          </div>

          {/* The Song, playing through every step */}
          <div
            data-song-sticker=""
            aria-hidden="true"
            className={cx(
              "absolute top-6 right-6 flex rotate-3 items-center gap-2 rounded-full border-[1.5px] border-ink bg-card px-3 py-1.5 text-[12px] text-ink",
              isKhmer ? "font-[family-name:var(--font-khmer)]" : "font-mono",
            )}
          >
            {t.howItGoes.songSticker}
            <span data-eq="" className="flex h-3.5 items-end gap-[2px]">
              {[0.6, 1, 0.5, 0.8].map((h, i) => (
                <span key={i} className="w-[2.5px] rounded-full bg-rose" style={{ height: `${h * 100}%` }} />
              ))}
            </span>
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute inset-0 max-sm:hidden">
            <p
              data-step-note=""
              className={cx(
                "absolute top-8 left-6 w-32 text-[12px] leading-snug text-ink",
                isKhmer ? "font-[family-name:var(--font-khmer)]" : "font-mono",
              )}
            >
              {step.note}
            </p>
            <Arrow data-step-doodle="" className="absolute top-20 left-16 w-24 text-ink" />
            <Sparkle className="absolute top-20 right-10 size-7 text-ink" />
            <Heart className="absolute right-16 bottom-20 size-7 text-rose" />
            <Squiggle data-step-doodle="" className="absolute bottom-10 left-8 w-16 text-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}
