import { Cloud, Envelope, Flower, Heart, Leaf, Sparkle } from "@/components/shared/doodles";
import { StoryMotion } from "./closing-motion";

export function Story() {
  return (
    <section aria-labelledby="story-title" className="relative mx-auto mt-32 max-w-6xl overflow-hidden px-5 py-10 sm:mt-40 sm:px-8">
      <div className="relative z-10 mx-auto max-w-[460px] text-center">
        <h2 id="story-title" className="font-display text-[clamp(26px,3.4vw,36px)] leading-[1.2] text-ink">
          It started as one page,
          <br />
          for one dinner.
        </h2>
        <p className="mt-6 text-[15.5px] leading-[1.7] text-muted">
          One question, a plan, and a time picker, built for one dinner. It made asking someone out feel a lot easier,
          so we opened it up for anyone to use.
        </p>
      </div>

      <StoryMotion className="pointer-events-none absolute inset-0 max-md:opacity-40">
          <Envelope data-story-envelope="" className="absolute bottom-10 left-[4%] w-28 -rotate-6 text-ink lg:w-36" />
          <Heart data-story-doodle="" className="absolute top-10 left-[16%] size-6 text-rose" />
          <Cloud data-story-doodle="" fill="var(--color-sky)" className="absolute top-4 left-[3%] w-14 text-ink" />
          <Flower data-story-doodle="" fill="var(--color-rose-soft)" className="absolute top-8 right-[8%] w-12 text-ink" />
          <Leaf data-story-doodle="" fill="var(--color-sage)" className="absolute right-[18%] bottom-16 w-10 text-ink" />
          <Sparkle data-story-doodle="" className="absolute right-[5%] bottom-8 size-8 text-ink" />
      </StoryMotion>
    </section>
  );
}
