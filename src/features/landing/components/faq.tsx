import { FaqMotion } from "./closing-motion";

/** English FAQ items kept as a server-readable export for structured JSON-LD in `src/app/page.tsx`. */
export const FAQ_QUESTIONS = [
  {
    q: "Can they say no?",
    a: "In Kitten Soft and Valentine Kitten, yes. \"Maybe another time\" is always available after a few playful button dodges, and you get a polite notice either way. Envelope and Love Notes are letters they answer by picking a time.",
  },
  {
    q: "Do they need an account or an app?",
    a: "No. They open your link in any phone or desktop browser with no sign-up or download. Only you log in with Telegram.",
  },
  {
    q: "Do I need Telegram?",
    a: "Yes. You log in with Telegram so our bot can message you (or a linked group chat) when they answer. The person you invite doesn't need Telegram, just the link.",
  },
  {
    q: "What if their answer doesn't reach me on Telegram?",
    a: "If you haven't started the bot yet, open it in Telegram and tap Start once. The share screen also warns you before you send a link without delivery set up, and every answer is saved in your dashboard too.",
  },
  {
    q: "Can I invite a group, or only one person?",
    a: "Each invite is for one person and records one answer. To ask more than one person, use Duplicate to copy an invite in one tap. You can still link a Telegram group chat if you want friends to see the answer.",
  },
  {
    q: "Can I add music and photos?",
    a: "Yes. You can add up to 3 photos for free with Kitten Soft. Paid themes ($0.99 once, or a bundle) add multi-stop layouts, a looping YouTube song clip (15, 30, or 60 seconds), and a shareable story card.",
  },
  {
    q: "What if none of my times work for them?",
    a: "Choose \"Let them pick\" when creating your invite. They get a calendar, a few suggested times, and a field to enter their own. Times always show in your invite's time zone.",
  },
  {
    q: "Who sees the link preview?",
    a: "Anyone the link is forwarded to sees your question in the preview, never their name. Invites aren't listed on search engines.",
  },
  {
    q: "How do paid themes work?",
    a: "Pay once ($0.99, ~4,000 KHR per theme, or save with a bundle) using any Bakong KHQR banking app like ABA, ACLEDA, or Wing. It unlocks right after payment and stays yours for all future invites.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. If you haven't opened or shared your theme yet, message @itsamnang on Telegram within 24 hours for a free swap or full KHQR refund. If an unlock, song, or Telegram alert breaks, ask within 7 days for a full refund.",
  },
  {
    q: "Can I change the plan after they say yes?",
    a: "Yes. You can still update the place, map link, dress code, notes, and photos. The question, times, and theme lock after they answer.",
  },
  {
    q: "Can I delete an invite?",
    a: "Yes, from the invite page in your dashboard. Deleting it removes the answer and linked groups permanently, and the link stops working.",
  },
] as const;

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto mt-24 max-w-3xl scroll-mt-24 px-5 sm:px-8">
      <h2 id="faq-title" className="text-center font-display text-[clamp(28px,3.6vw,40px)] text-ink">
        Common questions
      </h2>
      <FaqMotion>
        <div className="mt-10 border-t-[1.5px] border-ink">
          {FAQ_QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group border-b border-ink/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16.5px] leading-snug text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden="true" className="shrink-0 font-mono text-[20px] leading-none text-ink transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div data-answer="" className="overflow-hidden">
                <p className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-muted">{a}</p>
              </div>
            </details>
          ))}
        </div>
      </FaqMotion>
    </section>
  );
}
