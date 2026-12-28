import type { EnumValue } from "@/lib/enums";
import type { InlineKeyboardMarkup } from "@/lib/telegram/client";
import { escapeHtml } from "@/lib/telegram/html";

/** The commands the bot understands. */
export const Command = { Start: "start", Help: "help", Link: "link" } as const;

export type BotCommand = { command: string; arg: string };

/** A Link code as typed in a chat, normalised; null when it can't be one. */
export function parseLinkCode(arg: string): string | null {
  const code = arg.trim().toUpperCase();
  return /^[A-Z0-9]{8}$/.test(code) ? code : null;
}

/**
 * Extracts the Invite slug from a `/start inv_<slug>` deep-link payload;
 * null when `arg` isn't a valid invite start payload. Case is preserved.
 */
export function parseStartInviteSlug(arg: string): string | null {
  const match = /^inv_([A-Za-z0-9_-]{1,60})$/.exec(arg.trim());
  return match?.[1] ?? null;
}

/**
 * Reads a bot command such as "/link K7PQ2XRM" from a message's text. In
 * groups Telegram may address it as "/link@botname"; commands addressed to a
 * different bot are ignored.
 */
export function parseCommand(text: string, botUsername: string): BotCommand | null {
  const match = /^\/(\w+)(?:@(\w+))?(?:\s+(.*))?$/.exec(text);
  if (!match) return null;
  const [, command, addressee, arg] = match;
  if (addressee && addressee.toLowerCase() !== botUsername.toLowerCase()) return null;
  return { command: command!, arg: arg ?? "" };
}

/** What the bot does with a command sent in a group. */
export const GroupAction = { Link: "link", LinkUsage: "link-usage", Hint: "hint" } as const;
export type GroupAction = EnumValue<typeof GroupAction>;

export type GroupCommandMeaning =
  | { kind: typeof GroupAction.Link; code: string }
  | { kind: typeof GroupAction.LinkUsage }
  | { kind: typeof GroupAction.Hint }
  | null;

/**
 * What a command sent in a group asks the bot to do. The one-tap
 * `t.me/<bot>?startgroup=<Link code>` link arrives as `/start <code>`, so it
 * links the group exactly like `/link <code>`.
 */
export function interpretGroupCommand({ command, arg }: BotCommand): GroupCommandMeaning {
  const code = parseLinkCode(arg);
  switch (command) {
    case Command.Link:
      return code ? { kind: GroupAction.Link, code } : { kind: GroupAction.LinkUsage };
    case Command.Start:
      return code ? { kind: GroupAction.Link, code } : { kind: GroupAction.Hint };
    case Command.Help:
      return { kind: GroupAction.Hint };
    default:
      return null;
  }
}

/** What the bot does with a command sent in a private chat. */
export const PrivateAction = {
  StartInvite: "start-invite",
  Help: "help",
  LinkInPrivate: "link-in-private",
} as const;
export type PrivateAction = EnumValue<typeof PrivateAction>;

export type PrivateCommandMeaning =
  | { kind: typeof PrivateAction.StartInvite; slug: string }
  | { kind: typeof PrivateAction.Help }
  | { kind: typeof PrivateAction.LinkInPrivate }
  | null;

/** What a command sent in a private chat asks the bot to do. */
export function interpretPrivateCommand({ command, arg }: BotCommand): PrivateCommandMeaning {
  switch (command) {
    case Command.Start: {
      const slug = parseStartInviteSlug(arg);
      return slug ? { kind: PrivateAction.StartInvite, slug } : { kind: PrivateAction.Help };
    }
    case Command.Help:
      return { kind: PrivateAction.Help };
    case Command.Link:
      return { kind: PrivateAction.LinkInPrivate };
    default:
      return null;
  }
}

export type StartInviteReplyInput = {
  inviteId: string;
  slug: string;
  recipientName: string;
  appUrl: string;
};

const SHARE_TEASER = "I made you a little invite 💌";

/** Ready-to-share reply + inline buttons when a Creator opens `@bot?start=inv_<slug>`. */
export function buildStartInviteReply(input: StartInviteReplyInput): {
  text: string;
  replyMarkup: InlineKeyboardMarkup;
} {
  const shareUrl = new URL(`/invite/${encodeURIComponent(input.slug)}`, input.appUrl).toString();
  const studioUrl = new URL(`/dashboard/invites/${encodeURIComponent(input.inviteId)}`, input.appUrl).toString();
  const telegramShare = new URL("https://t.me/share/url");
  telegramShare.searchParams.set("url", shareUrl);
  telegramShare.searchParams.set("text", SHARE_TEASER);

  const trimmedName = input.recipientName.trim();
  const who = trimmedName ? ` for <b>${escapeHtml(trimmedName)}</b>` : "";
  const text = [
    "✨ <b>You're all set!</b> I'll message you right here the moment they answer.",
    "",
    `Your invite${who} is ready to send:`,
    escapeHtml(shareUrl),
  ].join("\n");

  return {
    text,
    replyMarkup: {
      inline_keyboard: [
        [{ text: "💌 Share invite", url: telegramShare.toString() }],
        [{ text: "✏️ Open in studio", url: studioUrl }],
      ],
    },
  };
}
