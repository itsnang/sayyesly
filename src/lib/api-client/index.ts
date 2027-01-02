import "server-only";
import { env } from "@/env";
import { AnswerKind, type EnumValue, type PurchaseStatus, type TimeOfDay } from "@/lib/enums";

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

export type ApiCreatorProfile = {
  id: string;
  telegramId: number;
  name: string;
  username: string | null;
  photoUrl: string | null;
  canDm: boolean;
  isTester: boolean;
  testerSince: string | null;
  createdAt: string;
  updatedAt: string;
};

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

export type ApiLinkedGroup = {
  id: string;
  title: string | null;
};

export type ApiEditableInvite = {
  id: string;
  slug: string;
  linkCode: string;
  themeId: string;
  recipientName: string;
  question: string;
  message: string | null;
  imageUrl: string | null;
  planPlace: string | null;
  planActivity: string | null;
  planMapUrl: string | null;
  planDressCode: string | null;
  planNotes: string | null;
  planPhotos: ApiPlanPhoto[];
  planTitle: string | null;
  planStops: ApiStop[];
  songUrl: string | null;
  songStart: number;
  songLength: number;
  timezone: string;
  allowCustomTime: boolean;
  timeOfDay: TimeOfDay;
  timeSlots: ApiTimeSlot[];
  answered: boolean;
  answerKind: AnswerKind | null;
  answerAt: string | null;
  expired: boolean;
  linkedGroups: ApiLinkedGroup[];
  createdAt: string;
};

export type SaveInviteInput = {
  recipientName?: string | undefined;
  question: string;
  message?: string | null | undefined;
  imageUrl?: string | null | undefined;
  planPlace?: string | null | undefined;
  planActivity?: string | null | undefined;
  planMapUrl?: string | null | undefined;
  planDressCode?: string | null | undefined;
  planNotes?: string | null | undefined;
  planPhotos?: ApiPlanPhoto[] | undefined;
  planTitle?: string | null | undefined;
  planStops?: ApiStop[] | undefined;
  songUrl?: string | null | undefined;
  songStart?: number | undefined;
  songLength?: number | undefined;
  timezone?: string | undefined;
  allowCustomTime?: boolean | undefined;
  timeOfDay?: TimeOfDay | undefined;
  timeSlots?: string[] | undefined;
  themeId: string;
};

export type ApiCreatedInvite = {
  id: string;
  slug: string;
  linkCode: string;
};

export type ApiUpdatedInvite = {
  id: string;
  slug: string;
  answeredWhileEditing: boolean;
};

export type ApiDuplicatedInvite = {
  id: string;
  slug: string;
  themeSwapped: boolean;
};

export type ApiReopenInviteResult = {
  reopened: boolean;
};

export type SubmitInviteAnswerInput = {
  answer: AnswerKind;
  timeSlotId?: string | null | undefined;
  customStartsAt?: string | null | undefined;
  note?: string | null | undefined;
  noDodges?: number | undefined;
};

export type ApiShopTheme = {
  id: string;
  name: string;
  priceCents: number;
  regularPriceCents: number | null;
  usable: boolean;
};

export type ApiShopBundle = {
  id: string;
  name: string;
  priceCents: number;
  themeIds: string[];
  usable: boolean;
  remainingThemeIds: string[];
  seasonal: boolean;
};

export type ApiBillingShop = {
  themes: ApiShopTheme[];
  bundles: ApiShopBundle[];
  isTester: boolean;
};

export type StartPurchaseInput =
  | { themeId: string; bundleId?: undefined }
  | { bundleId: string; themeId?: undefined };

export const ApiStartPurchaseOutcome = {
  Owned: "owned",
  Pending: "pending",
} as const;
export type ApiStartPurchaseOutcome = EnumValue<typeof ApiStartPurchaseOutcome>;

export type ApiPurchase = {
  id: string;
  themeId: string | null;
  bundleId: string | null;
  status: PurchaseStatus;
  amountCents: number;
  qrString: string | null;
  qrImageUrl: string | null;
  checkoutUrl: string | null;
  expiresAt: string | null;
  paidAt: string | null;
  createdAt: string;
};

export type ApiStartPurchaseResult = {
  outcome: ApiStartPurchaseOutcome;
  purchase?: ApiPurchase | undefined;
};

export type PresignUploadInput = {
  contentType: string;
  size: number;
};

export type ApiPresignedUpload = {
  uploadUrl: string;
  publicUrl: string;
  contentType: string;
};

export type CommitBoothStripInput = {
  publicUrl: string;
};

export type ApiCommittedBoothStrip = {
  boothStripUrl: string;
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

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

async function requestRaw(
  path: string,
  init: { method: HttpMethod; body?: unknown },
  options: ApiClientOptions = {},
): Promise<Response> {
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
  return res;
}

async function requestJson<T>(
  path: string,
  init: { method: HttpMethod; body?: unknown },
  options: ApiClientOptions = {},
): Promise<T> {
  const res = await requestRaw(path, init, options);
  return (await res.json()) as T;
}

async function requestVoid(
  path: string,
  init: { method: HttpMethod; body?: unknown },
  options: ApiClientOptions = {},
): Promise<void> {
  await requestRaw(path, init, options);
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function fetchCurrentCreator(options: AuthenticatedApiClientOptions): Promise<ApiCreatorProfile> {
  return requestJson<ApiCreatorProfile>("/v1/auth/me", { method: "GET" }, options);
}

// ---------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------

export async function fetchThemes(options: ApiClientOptions = {}): Promise<ApiTheme[]> {
  const data = await requestJson<{ themes: ApiTheme[] }>("/v1/themes", { method: "GET" }, options);
  return data.themes;
}

// ---------------------------------------------------------------------------
// Invites (Public + Creator Dashboard CRUD)
// ---------------------------------------------------------------------------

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

export async function fetchEditableInvite(
  id: string,
  options: AuthenticatedApiClientOptions,
): Promise<ApiEditableInvite | null> {
  try {
    return await requestJson<ApiEditableInvite>(
      `/v1/dashboard/invites/${encodeURIComponent(id)}`,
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

export async function createInvite(
  input: SaveInviteInput,
  options: AuthenticatedApiClientOptions,
): Promise<ApiCreatedInvite> {
  return requestJson<ApiCreatedInvite>(
    "/v1/dashboard/invites",
    { method: "POST", body: input },
    options,
  );
}

export async function updateInvite(
  id: string,
  input: SaveInviteInput,
  options: AuthenticatedApiClientOptions,
): Promise<ApiUpdatedInvite> {
  return requestJson<ApiUpdatedInvite>(
    `/v1/dashboard/invites/${encodeURIComponent(id)}`,
    { method: "PATCH", body: input },
    options,
  );
}

export async function duplicateInvite(
  id: string,
  options: AuthenticatedApiClientOptions,
): Promise<ApiDuplicatedInvite> {
  return requestJson<ApiDuplicatedInvite>(
    `/v1/dashboard/invites/${encodeURIComponent(id)}/duplicate`,
    { method: "POST" },
    options,
  );
}

export async function reopenInvite(
  id: string,
  options: AuthenticatedApiClientOptions,
): Promise<ApiReopenInviteResult> {
  return requestJson<ApiReopenInviteResult>(
    `/v1/dashboard/invites/${encodeURIComponent(id)}/reopen`,
    { method: "POST" },
    options,
  );
}

export async function deleteInvite(id: string, options: AuthenticatedApiClientOptions): Promise<void> {
  await requestVoid(
    `/v1/dashboard/invites/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    options,
  );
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

// ---------------------------------------------------------------------------
// Billing
// ---------------------------------------------------------------------------

export async function fetchBillingShop(options: AuthenticatedApiClientOptions): Promise<ApiBillingShop> {
  return requestJson<ApiBillingShop>("/v1/billing/shop", { method: "GET" }, options);
}

export async function startPurchase(
  input: StartPurchaseInput,
  options: AuthenticatedApiClientOptions,
): Promise<ApiStartPurchaseResult> {
  return requestJson<ApiStartPurchaseResult>(
    "/v1/billing/purchases",
    { method: "POST", body: input },
    options,
  );
}

export async function fetchPurchaseStatus(
  id: string,
  options: AuthenticatedApiClientOptions,
): Promise<ApiPurchase> {
  return requestJson<ApiPurchase>(
    `/v1/billing/purchases/${encodeURIComponent(id)}`,
    { method: "GET" },
    options,
  );
}

// ---------------------------------------------------------------------------
// Uploads
// ---------------------------------------------------------------------------

export async function presignPlanPhoto(
  input: PresignUploadInput,
  options: AuthenticatedApiClientOptions,
): Promise<ApiPresignedUpload> {
  return requestJson<ApiPresignedUpload>(
    "/v1/uploads/plan-photo",
    { method: "POST", body: input },
    options,
  );
}

export async function presignBoothStrip(
  slug: string,
  input: PresignUploadInput,
  options: ApiClientOptions = {},
): Promise<ApiPresignedUpload> {
  return requestJson<ApiPresignedUpload>(
    `/v1/invites/${encodeURIComponent(slug)}/booth-strip`,
    { method: "POST", body: { action: "presign", ...input } },
    options,
  );
}

export async function commitBoothStrip(
  slug: string,
  input: CommitBoothStripInput,
  options: ApiClientOptions = {},
): Promise<ApiCommittedBoothStrip> {
  return requestJson<ApiCommittedBoothStrip>(
    `/v1/invites/${encodeURIComponent(slug)}/booth-strip`,
    { method: "POST", body: { action: "commit", ...input } },
    options,
  );
}
