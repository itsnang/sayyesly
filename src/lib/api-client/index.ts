import "server-only";
import { env } from "@/env";
import { AnswerKind, type EnumValue, type TimeOfDay } from "@/lib/enums";

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export type ApiClientOptions = {
  baseUrl?: string | undefined;
  token?: string | undefined;
  fetch?: FetchLike | undefined;
  signal?: AbortSignal | undefined;
};

export type AuthenticatedApiClientOptions = Omit<ApiClientOptions, "token"> & {
  token: string;
};

/** RFC 7807 Problem Details envelope returned by the Rust `/v1` API. */
export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail?: string | undefined;
  code: string;
};

/** Typed error mapped from an RFC 7807 `application/problem+json` response (or HTTP failure). */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly detail: string | undefined;
  readonly type: string;

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title);
    this.name = "ApiClientError";
    this.status = problem.status;
    this.code = problem.code;
    this.title = problem.title;
    this.detail = problem.detail;
    this.type = problem.type;
  }
}

export type ApiTheme = {
  id: string;
  name: string;
  priceCents: number;
  regularPriceCents: number | null;
  isActive: boolean;
  sortOrder: number;
  usable: boolean;
};

export type ApiQuestionSegment = {
  text: string;
  emphasis: boolean;
};

export type ApiPlanPhoto = {
  url: string;
  alt: string;
  caption?: string;
};

export type ApiStop = {
  title: string;
  line: string | null;
  time: string | null;
  description: string | null;
  place: string | null;
  mapUrl: string | null;
  photos: ApiPlanPhoto[];
};

export type ApiPlan = {
  place: string | null;
  activity: string | null;
  mapUrl: string | null;
  dressCode: string | null;
  notes: string | null;
  photos: ApiPlanPhoto[];
  title: string | null;
  stops: ApiStop[];
};

export type ApiTimeSlot = {
  id: string;
  startsAt: string;
};

export type ApiSongClip = {
  id: string;
  url: string;
  start: number;
  length: number;
};

export type ApiPublicAnswer = {
  answer: AnswerKind;
  startsAt: string | null;
  note: string | null;
  boothStripUrl?: string | null;
};

export type ApiPublicInvite = {
  id: string;
  slug: string;
  themeId: string;
  recipientName: string;
  question: ApiQuestionSegment[];
  message: string | null;
  imageUrl: string | null;
  plan: ApiPlan;
  timezone: string;
  timeSlots: ApiTimeSlot[];
  allowCustomTime: boolean;
  timeOfDay: TimeOfDay;
  song: ApiSongClip | null;
  answer: ApiPublicAnswer | null;
  expired: boolean;
};

export const ApiInviteStatus = {
  ...AnswerKind,
  Expired: "expired",
  Waiting: "waiting",
} as const;
export type ApiInviteStatus = EnumValue<typeof ApiInviteStatus>;

export type ApiInviteSummary = {
  id: string;
  themeId: string;
  slug: string;
  recipientName: string;
  question: string;
  status: ApiInviteStatus;
  agreedAt: string | null;
  timezone: string;
  createdAt: string;
};

export type SubmitInviteAnswerInput = {
  answer: AnswerKind;
  timeSlotId?: string | null | undefined;
  customStartsAt?: string | null | undefined;
  note?: string | null | undefined;
  noDodges?: number | undefined;
};

/** Returns true when the standalone Rust API bridge is enabled via `SAYYESLY_API_URL` (or an explicit override). */
export function isRustApiEnabled(baseUrl?: string | null): boolean {
  const resolved = baseUrl === undefined ? env.SAYYESLY_API_URL : baseUrl;
  return Boolean(resolved?.trim());
}

function resolveBaseUrl(baseUrl?: string): string {
  const raw = (baseUrl ?? env.SAYYESLY_API_URL)?.trim();
  if (!raw) {
    throw new Error("SAYYESLY_API_URL is not configured");
  }
  return raw.replace(/\/+$/, "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function parseProblemError(res: Response): Promise<ApiClientError> {
  const raw = (await res.json().catch(() => null)) as unknown;
  if (isRecord(raw)) {
    const type = typeof raw.type === "string" && raw.type ? raw.type : "about:blank";
    const title = typeof raw.title === "string" && raw.title ? raw.title : res.statusText || "Request failed";
    const status = typeof raw.status === "number" ? raw.status : res.status;
    const code = typeof raw.code === "string" && raw.code ? raw.code : "HTTP_ERROR";
    const detail = typeof raw.detail === "string" ? raw.detail : undefined;
    return new ApiClientError({ type, title, status, detail, code });
  }
  return new ApiClientError({
    type: "about:blank",
    title: res.statusText || "Request failed",
    status: res.status,
    code: "HTTP_ERROR",
  });
}

async function requestJson<T>(
  path: string,
  init: { method: "GET" | "POST"; body?: unknown },
  options: ApiClientOptions = {},
): Promise<T> {
  const baseUrl = resolveBaseUrl(options.baseUrl);
  const fetchFn = options.fetch ?? fetch;
  const headers = new Headers({ Accept: "application/json" });
  const token = options.token?.trim();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  let body: string | undefined;
  if (init.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(init.body);
  }

  const res = await fetchFn(`${baseUrl}${path}`, {
    method: init.method,
    headers,
    cache: "no-store",
    ...(body !== undefined ? { body } : {}),
    ...(options.signal !== undefined ? { signal: options.signal } : {}),
  });

  if (!res.ok) {
    throw await parseProblemError(res);
  }
  return (await res.json()) as T;
}

export async function fetchThemes(options: ApiClientOptions = {}): Promise<ApiTheme[]> {
  const data = await requestJson<{ themes: ApiTheme[] }>("/v1/themes", { method: "GET" }, options);
  return data.themes;
}

export async function fetchPublicInvite(
  slug: string,
  options: ApiClientOptions = {},
): Promise<ApiPublicInvite | null> {
  try {
    return await requestJson<ApiPublicInvite>(
      `/v1/invites/${encodeURIComponent(slug)}`,
      { method: "GET" },
      options,
    );
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404 && error.code === "INVITE_NOT_FOUND") {
      return null;
    }
    throw error;
  }
}

export async function fetchDashboardInvites(options: AuthenticatedApiClientOptions): Promise<ApiInviteSummary[]> {
  const data = await requestJson<{ invites: ApiInviteSummary[] }>(
    "/v1/dashboard/invites",
    { method: "GET" },
    options,
  );
  return data.invites;
}

export async function submitInviteAnswer(
  slug: string,
  input: SubmitInviteAnswerInput,
  options: ApiClientOptions = {},
): Promise<ApiPublicAnswer> {
  const data = await requestJson<{ answer: ApiPublicAnswer }>(
    `/v1/invites/${encodeURIComponent(slug)}/answer`,
    { method: "POST", body: input },
    options,
  );
  return data.answer;
}
