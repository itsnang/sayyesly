import { describe, expect, mock, test } from "bun:test";

import { AnswerKind, PurchaseStatus, TimeOfDay } from "@/lib/enums";

import type { FetchLike } from "./index";

mock.module("server-only", () => ({}));

const {
  ApiClientError,
  ApiInviteStatus,
  ApiStartPurchaseOutcome,
  isRustApiEnabled,
  fetchCurrentCreator,
  fetchThemes,
  fetchPublicInvite,
  fetchDashboardInvites,
  fetchEditableInvite,
  createInvite,
  updateInvite,
  duplicateInvite,
  reopenInvite,
  deleteInvite,
  submitInviteAnswer,
  fetchBillingShop,
  startPurchase,
  fetchPurchaseStatus,
  presignPlanPhoto,
  presignBoothStrip,
  commitBoothStrip,
} = await import("./index");

const BASE_URL = "https://api.sayyesly.site";

function jsonResponse(body: unknown, status = 200, contentType = "application/json"): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": contentType },
  });
}

describe("isRustApiEnabled", () => {
  test("returns false when SAYYESLY_API_URL is unset and respects explicit overrides", () => {
    expect(isRustApiEnabled()).toBe(false);
    expect(isRustApiEnabled(null)).toBe(false);
    expect(isRustApiEnabled("")).toBe(false);
    expect(isRustApiEnabled("   ")).toBe(false);
    expect(isRustApiEnabled(BASE_URL)).toBe(true);
  });

  test("rejects without calling fetch when disabled and no baseUrl override is given", async () => {
    let called = false;
    const fakeFetch: FetchLike = async () => {
      called = true;
      return new Response(null, { status: 200 });
    };

    await expect(fetchThemes({ fetch: fakeFetch })).rejects.toThrow("SAYYESLY_API_URL");
    expect(called).toBe(false);
  });
});

describe("fetchCurrentCreator", () => {
  test("fetches authenticated Creator profile from GET /v1/auth/me", async () => {
    const sampleCreator = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      telegramId: 123456789,
      name: "Nang",
      username: "nang",
      photoUrl: "https://t.me/nang.jpg",
      canDm: true,
      isTester: true,
      testerSince: "2026-04-01T00:00:00.000Z",
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-04-15T00:00:00.000Z",
    };

    const captured: { url: string; method: string | undefined; auth: string | null } = {
      url: "",
      method: undefined,
      auth: null,
    };
    const fakeFetch: FetchLike = async (input, init) => {
      captured.url = String(input);
      captured.method = init?.method;
      captured.auth = new Headers(init?.headers).get("authorization");
      return jsonResponse(sampleCreator);
    };

    const creator = await fetchCurrentCreator({
      baseUrl: BASE_URL,
      token: "creator-jwt",
      fetch: fakeFetch,
    });

    expect(captured.url).toBe(`${BASE_URL}/v1/auth/me`);
    expect(captured.method).toBe("GET");
    expect(captured.auth).toBe("Bearer creator-jwt");
    expect(creator).toEqual(sampleCreator);
  });
});

describe("fetchThemes", () => {
  test("fetches themes from GET /v1/themes, trims trailing slashes, and omits Authorization when anonymous", async () => {
    const calls: { url: string; init?: RequestInit | undefined }[] = [];
    const fakeFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      calls.push({ url: String(input), init });
      return jsonResponse({
        themes: [
          {
            id: "classic",
            name: "Classic",
            priceCents: 0,
            regularPriceCents: null,
            isActive: true,
            sortOrder: 0,
            usable: true,
          },
          {
            id: "love-notes",
            name: "Love Notes",
            priceCents: 99,
            regularPriceCents: 199,
            isActive: true,
            sortOrder: 1,
            usable: false,
          },
        ],
      });
    };

    const themes = await fetchThemes({ baseUrl: `${BASE_URL}///`, fetch: fakeFetch });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${BASE_URL}/v1/themes`);
    expect(calls[0]?.init?.method).toBe("GET");
    expect(calls[0]?.init?.cache).toBe("no-store");
    const headers = new Headers(calls[0]?.init?.headers);
    expect(headers.get("accept")).toBe("application/json");
    expect(headers.get("authorization")).toBeNull();
    expect(themes).toEqual([
      {
        id: "classic",
        name: "Classic",
        priceCents: 0,
        regularPriceCents: null,
        isActive: true,
        sortOrder: 0,
        usable: true,
      },
      {
        id: "love-notes",
        name: "Love Notes",
        priceCents: 99,
        regularPriceCents: 199,
        isActive: true,
        sortOrder: 1,
        usable: false,
      },
    ]);
  });

  test("forwards Authorization: Bearer <token> when a Creator session token is provided", async () => {
    const captured: { authHeader: string | null } = { authHeader: null };
    const fakeFetch: FetchLike = async (_input, init) => {
      captured.authHeader = new Headers(init?.headers).get("authorization");
      return jsonResponse({ themes: [] });
    };

    await fetchThemes({ baseUrl: BASE_URL, token: "jwt.header.sig", fetch: fakeFetch });

    expect(captured.authHeader).toBe("Bearer jwt.header.sig");
  });

  test("maps RFC 7807 Problem Details errors into ApiClientError", async () => {
    const fakeFetch = async (): Promise<Response> =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/internal-error",
          title: "Internal Server Error",
          status: 500,
          detail: "database unavailable",
          code: "INTERNAL_ERROR",
        },
        500,
        "application/problem+json",
      );

    let caught: unknown;
    try {
      await fetchThemes({ baseUrl: BASE_URL, fetch: fakeFetch });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(ApiClientError);
    const err = caught as InstanceType<typeof ApiClientError>;
    expect(err.status).toBe(500);
    expect(err.code).toBe("INTERNAL_ERROR");
    expect(err.title).toBe("Internal Server Error");
    expect(err.detail).toBe("database unavailable");
    expect(err.type).toBe("https://api.sayyesly.site/problems/internal-error");
    expect(err.message).toBe("database unavailable");
  });
});

describe("fetchPublicInvite", () => {
  test("fetches a public Invite from GET /v1/invites/{slug} with encoded slug", async () => {
    const sampleInvite = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      slug: "coffee date/1",
      themeId: "classic",
      recipientName: "Mina",
      question: [
        { text: "will you have ", emphasis: false },
        { text: "coffee", emphasis: true },
        { text: " with me?", emphasis: false },
      ],
      message: "bring a sweater",
      imageUrl: "https://cdn.sayyesly.site/cover.jpg",
      plan: {
        place: "Brown Coffee",
        activity: "Iced latte",
        mapUrl: "https://maps.google.com/?q=brown",
        dressCode: "cozy",
        notes: "corner table",
        photos: [{ url: "https://cdn.sayyesly.site/p1.jpg", alt: "cafe" }],
        title: null,
        stops: [
          {
            title: "Iced latte",
            line: null,
            time: null,
            description: null,
            place: "Brown Coffee",
            mapUrl: "https://maps.google.com/?q=brown",
            photos: [{ url: "https://cdn.sayyesly.site/p1.jpg", alt: "cafe" }],
          },
        ],
      },
      timezone: "Asia/Phnom_Penh",
      timeSlots: [{ id: "slot-1", startsAt: "2026-05-01T10:00:00.000Z" }],
      allowCustomTime: false,
      timeOfDay: TimeOfDay.Afternoon,
      song: {
        id: "dQw4w9WgXcQ",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        start: 15,
        length: 30,
      },
      answer: {
        answer: AnswerKind.Yes,
        startsAt: "2026-05-01T10:00:00.000Z",
        note: "can't wait!",
        boothStripUrl: null,
      },
      expired: false,
    };

    let requestedUrl = "";
    const fakeFetch = async (input: RequestInfo | URL): Promise<Response> => {
      requestedUrl = String(input);
      return jsonResponse(sampleInvite);
    };

    const result = await fetchPublicInvite("coffee date/1", { baseUrl: BASE_URL, fetch: fakeFetch });

    expect(requestedUrl).toBe(`${BASE_URL}/v1/invites/coffee%20date%2F1`);
    expect(result).toEqual(sampleInvite);
  });

  test("returns null on 404 INVITE_NOT_FOUND RFC 7807 response", async () => {
    const fakeFetch = async (): Promise<Response> =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/invite-not-found",
          title: "Invite not found",
          status: 404,
          detail: "No invite matches slug missing-slug",
          code: "INVITE_NOT_FOUND",
        },
        404,
        "application/problem+json",
      );

    const result = await fetchPublicInvite("missing-slug", { baseUrl: BASE_URL, fetch: fakeFetch });
    expect(result).toBeNull();
  });

  test("throws ApiClientError on non-INVITE_NOT_FOUND 404 responses", async () => {
    const fakeFetch = async (): Promise<Response> =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/not-found",
          title: "Not Found",
          status: 404,
          code: "ROUTE_NOT_FOUND",
        },
        404,
        "application/problem+json",
      );

    await expect(fetchPublicInvite("slug", { baseUrl: BASE_URL, fetch: fakeFetch })).rejects.toMatchObject({
      name: "ApiClientError",
      status: 404,
      code: "ROUTE_NOT_FOUND",
    });
  });
});

describe("fetchDashboardInvites", () => {
  test("forwards Bearer token to GET /v1/dashboard/invites and unwraps invites", async () => {
    const sampleInvites = [
      {
        id: "inv-1",
        themeId: "love-notes",
        slug: "dinner-friday",
        recipientName: "Mina",
        question: "will you have dinner with me?",
        status: ApiInviteStatus.Waiting,
        agreedAt: null,
        timezone: "Asia/Phnom_Penh",
        createdAt: "2026-04-20T08:00:00.000Z",
      },
      {
        id: "inv-2",
        themeId: "classic",
        slug: "coffee-sun",
        recipientName: "Lina",
        question: "coffee on Sunday?",
        status: ApiInviteStatus.Yes,
        agreedAt: "2026-04-26T09:00:00.000Z",
        timezone: "Asia/Phnom_Penh",
        createdAt: "2026-04-18T08:00:00.000Z",
      },
    ];

    const captured: { url: string; auth: string | null } = { url: "", auth: null };
    const fakeFetch: FetchLike = async (input, init) => {
      captured.url = String(input);
      captured.auth = new Headers(init?.headers).get("authorization");
      return jsonResponse({ invites: sampleInvites });
    };

    const invites = await fetchDashboardInvites({
      baseUrl: BASE_URL,
      token: "creator-session-jwt",
      fetch: fakeFetch,
    });

    expect(captured.url).toBe(`${BASE_URL}/v1/dashboard/invites`);
    expect(captured.auth).toBe("Bearer creator-session-jwt");
    expect(invites).toEqual(sampleInvites);
  });

  test("maps 401 RFC 7807 error when Creator session token is rejected", async () => {
    const fakeFetch = async (): Promise<Response> =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/unauthorized",
          title: "Unauthorized",
          status: 401,
          detail: "Invalid or expired session token",
          code: "UNAUTHORIZED",
        },
        401,
        "application/problem+json",
      );

    await expect(
      fetchDashboardInvites({ baseUrl: BASE_URL, token: "expired-jwt", fetch: fakeFetch }),
    ).rejects.toMatchObject({
      name: "ApiClientError",
      status: 401,
      code: "UNAUTHORIZED",
      title: "Unauthorized",
      detail: "Invalid or expired session token",
      type: "https://api.sayyesly.site/problems/unauthorized",
    });
  });
});

describe("Creator invite CRUD endpoints", () => {
  const sampleEditable = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    slug: "dinner-friday",
    linkCode: "LINK1234",
    themeId: "love-notes",
    recipientName: "Mina",
    question: "dinner on Friday?",
    message: "dress warm",
    imageUrl: null,
    planPlace: "Malys",
    planActivity: "Dinner",
    planMapUrl: "https://maps.google.com/?q=malys",
    planDressCode: "smart casual",
    planNotes: null,
    planPhotos: [],
    planTitle: null,
    planStops: [],
    songUrl: null,
    songStart: 0,
    songLength: 30,
    timezone: "Asia/Phnom_Penh",
    allowCustomTime: true,
    timeOfDay: TimeOfDay.Evening,
    timeSlots: [{ id: "slot-1", startsAt: "2026-05-01T12:00:00.000Z" }],
    answered: false,
    answerKind: null,
    answerAt: null,
    expired: false,
    linkedGroups: [{ id: "grp-1", title: "Besties" }],
    createdAt: "2026-04-20T08:00:00.000Z",
  };

  test("fetchEditableInvite fetches GET /v1/dashboard/invites/{id} and returns null on 404 INVITE_NOT_FOUND", async () => {
    let capturedUrl = "";
    const fakeFetch: FetchLike = async (input) => {
      capturedUrl = String(input);
      return jsonResponse(sampleEditable);
    };

    const result = await fetchEditableInvite(sampleEditable.id, {
      baseUrl: BASE_URL,
      token: "jwt",
      fetch: fakeFetch,
    });
    expect(capturedUrl).toBe(`${BASE_URL}/v1/dashboard/invites/${sampleEditable.id}`);
    expect(result).toEqual(sampleEditable);

    const missingFetch: FetchLike = async () =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/invite-not-found",
          title: "Not Found",
          status: 404,
          code: "INVITE_NOT_FOUND",
        },
        404,
        "application/problem+json",
      );
    const missing = await fetchEditableInvite("missing-id", {
      baseUrl: BASE_URL,
      token: "jwt",
      fetch: missingFetch,
    });
    expect(missing).toBeNull();
  });

  test("createInvite posts to POST /v1/dashboard/invites", async () => {
    const captured: { url: string; method: string | undefined; body: unknown } = {
      url: "",
      method: undefined,
      body: undefined,
    };
    const fakeFetch: FetchLike = async (input, init) => {
      captured.url = String(input);
      captured.method = init?.method;
      captured.body = JSON.parse(String(init?.body ?? "{}"));
      return jsonResponse({ id: "inv-new", slug: "coffee-date", linkCode: "ABCD1234" }, 201);
    };

    const created = await createInvite(
      {
        recipientName: "Mina",
        question: "coffee?",
        themeId: "classic",
        timeSlots: ["2026-05-01T10:00:00.000Z"],
      },
      { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch },
    );

    expect(captured.url).toBe(`${BASE_URL}/v1/dashboard/invites`);
    expect(captured.method).toBe("POST");
    expect(captured.body).toEqual({
      recipientName: "Mina",
      question: "coffee?",
      themeId: "classic",
      timeSlots: ["2026-05-01T10:00:00.000Z"],
    });
    expect(created).toEqual({ id: "inv-new", slug: "coffee-date", linkCode: "ABCD1234" });
  });

  test("updateInvite sends PATCH /v1/dashboard/invites/{id}", async () => {
    const captured: { url: string; method: string | undefined; body: unknown } = {
      url: "",
      method: undefined,
      body: undefined,
    };
    const fakeFetch: FetchLike = async (input, init) => {
      captured.url = String(input);
      captured.method = init?.method;
      captured.body = JSON.parse(String(init?.body ?? "{}"));
      return jsonResponse({ id: "inv-1", slug: "coffee-date", answeredWhileEditing: true });
    };

    const updated = await updateInvite(
      "inv-1",
      { question: "coffee?", themeId: "classic", planPlace: "Brown" },
      { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch },
    );

    expect(captured.url).toBe(`${BASE_URL}/v1/dashboard/invites/inv-1`);
    expect(captured.method).toBe("PATCH");
    expect(captured.body).toEqual({ question: "coffee?", themeId: "classic", planPlace: "Brown" });
    expect(updated).toEqual({ id: "inv-1", slug: "coffee-date", answeredWhileEditing: true });
  });

  test("duplicateInvite, reopenInvite, and deleteInvite call their exact endpoints", async () => {
    const calls: { url: string; method: string | undefined; auth: string | null }[] = [];
    const fakeFetch: FetchLike = async (input, init) => {
      const url = String(input);
      calls.push({ url, method: init?.method, auth: new Headers(init?.headers).get("authorization") });
      if (url.endsWith("/duplicate")) {
        return jsonResponse({ id: "inv-copy", slug: "coffee-date-2", themeSwapped: false }, 201);
      }
      if (url.endsWith("/reopen")) {
        return jsonResponse({ reopened: true });
      }
      return new Response(null, { status: 204 });
    };

    const duplicated = await duplicateInvite("inv-1", { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch });
    const reopened = await reopenInvite("inv-1", { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch });
    await deleteInvite("inv-1", { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch });

    expect(duplicated).toEqual({ id: "inv-copy", slug: "coffee-date-2", themeSwapped: false });
    expect(reopened).toEqual({ reopened: true });
    expect(calls).toEqual([
      { url: `${BASE_URL}/v1/dashboard/invites/inv-1/duplicate`, method: "POST", auth: "Bearer jwt" },
      { url: `${BASE_URL}/v1/dashboard/invites/inv-1/reopen`, method: "POST", auth: "Bearer jwt" },
      { url: `${BASE_URL}/v1/dashboard/invites/inv-1`, method: "DELETE", auth: "Bearer jwt" },
    ]);
  });
});

describe("submitInviteAnswer", () => {
  test("posts JSON answer payload to POST /v1/invites/{slug}/answer and unwraps 201 answer", async () => {
    const captured: {
      url: string;
      method: string | undefined;
      contentType: string | null;
      body: string | undefined;
    } = {
      url: "",
      method: undefined,
      contentType: null,
      body: undefined,
    };

    const fakeFetch: FetchLike = async (input, init) => {
      captured.url = String(input);
      captured.method = init?.method;
      captured.contentType = new Headers(init?.headers).get("content-type");
      captured.body = typeof init?.body === "string" ? init.body : undefined;
      return jsonResponse(
        {
          answer: {
            answer: AnswerKind.Yes,
            startsAt: "2026-05-01T10:00:00.000Z",
            note: "see you there!",
          },
        },
        201,
      );
    };

    const result = await submitInviteAnswer(
      "dinner-friday",
      {
        answer: AnswerKind.Yes,
        timeSlotId: "slot-1",
        note: "see you there!",
        noDodges: 3,
      },
      { baseUrl: BASE_URL, fetch: fakeFetch },
    );

    expect(captured.url).toBe(`${BASE_URL}/v1/invites/dinner-friday/answer`);
    expect(captured.method).toBe("POST");
    expect(captured.contentType).toBe("application/json");
    expect(JSON.parse(captured.body ?? "{}")).toEqual({
      answer: AnswerKind.Yes,
      timeSlotId: "slot-1",
      note: "see you there!",
      noDodges: 3,
    });
    expect(result).toEqual({
      answer: AnswerKind.Yes,
      startsAt: "2026-05-01T10:00:00.000Z",
      note: "see you there!",
    });
  });

  test("maps 409 conflict RFC 7807 response into ApiClientError", async () => {
    const fakeFetch = async (): Promise<Response> =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/invite-already-answered",
          title: "Invite already answered",
          status: 409,
          detail: "This invite already has a saved answer",
          code: "INVITE_ALREADY_ANSWERED",
        },
        409,
        "application/problem+json",
      );

    await expect(
      submitInviteAnswer("dinner-friday", { answer: AnswerKind.MaybeLater }, { baseUrl: BASE_URL, fetch: fakeFetch }),
    ).rejects.toMatchObject({
      name: "ApiClientError",
      status: 409,
      code: "INVITE_ALREADY_ANSWERED",
      title: "Invite already answered",
      detail: "This invite already has a saved answer",
      type: "https://api.sayyesly.site/problems/invite-already-answered",
    });
  });

  test("maps 422 validation RFC 7807 response into ApiClientError", async () => {
    const fakeFetch = async (): Promise<Response> =>
      jsonResponse(
        {
          type: "https://api.sayyesly.site/problems/invalid-answer",
          title: "Invalid answer",
          status: 422,
          detail: "A yes answer requires a valid timeSlotId or customStartsAt",
          code: "INVALID_ANSWER_INPUT",
        },
        422,
        "application/problem+json",
      );

    await expect(
      submitInviteAnswer("dinner-friday", { answer: AnswerKind.Yes }, { baseUrl: BASE_URL, fetch: fakeFetch }),
    ).rejects.toMatchObject({
      name: "ApiClientError",
      status: 422,
      code: "INVALID_ANSWER_INPUT",
      title: "Invalid answer",
      detail: "A yes answer requires a valid timeSlotId or customStartsAt",
      type: "https://api.sayyesly.site/problems/invalid-answer",
    });
  });

  test("maps non-JSON HTTP failure responses into a safe fallback ApiClientError", async () => {
    const fakeFetch = async (): Promise<Response> =>
      new Response("<html>Bad Gateway</html>", {
        status: 502,
        statusText: "Bad Gateway",
        headers: { "Content-Type": "text/html" },
      });

    let caught: unknown;
    try {
      await submitInviteAnswer("dinner-friday", { answer: AnswerKind.MaybeLater }, { baseUrl: BASE_URL, fetch: fakeFetch });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(ApiClientError);
    const err = caught as InstanceType<typeof ApiClientError>;
    expect(err.status).toBe(502);
    expect(err.code).toBe("HTTP_ERROR");
    expect(err.title).toBe("Bad Gateway");
    expect(err.detail).toBeUndefined();
    expect(err.type).toBe("about:blank");
    expect(err.message).toBe("Bad Gateway");
  });
});

describe("Billing endpoints", () => {
  test("fetchBillingShop fetches GET /v1/billing/shop with Bearer token", async () => {
    const sampleShop = {
      themes: [
        { id: "classic", name: "Classic", priceCents: 0, regularPriceCents: null, usable: true },
        { id: "love-notes", name: "Love Notes", priceCents: 99, regularPriceCents: 199, usable: false },
      ],
      bundles: [
        {
          id: "all-themes",
          name: "All Themes",
          priceCents: 499,
          themeIds: ["love-notes"],
          usable: false,
          remainingThemeIds: ["love-notes"],
          seasonal: false,
        },
      ],
      isTester: false,
    };

    let capturedUrl = "";
    const fakeFetch: FetchLike = async (input) => {
      capturedUrl = String(input);
      return jsonResponse(sampleShop);
    };

    const shop = await fetchBillingShop({ baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch });
    expect(capturedUrl).toBe(`${BASE_URL}/v1/billing/shop`);
    expect(shop).toEqual(sampleShop);
  });

  test("startPurchase posts to POST /v1/billing/purchases and fetchPurchaseStatus polls GET /v1/billing/purchases/{id}", async () => {
    const pendingPurchase = {
      id: "pur-1",
      themeId: "love-notes",
      bundleId: null,
      status: PurchaseStatus.Pending,
      amountCents: 99,
      qrString: "000201010212",
      qrImageUrl: "https://cutluy.com/api/render/khqr/000201010212.svg",
      checkoutUrl: "https://cutluy.com/pay/pay_1",
      expiresAt: "2026-05-01T12:05:00.000Z",
      paidAt: null,
      createdAt: "2026-05-01T12:00:00.000Z",
    };

    const calls: { url: string; method: string | undefined; body: unknown }[] = [];
    const fakeFetch: FetchLike = async (input, init) => {
      const url = String(input);
      calls.push({
        url,
        method: init?.method,
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
      });
      if (init?.method === "POST") {
        return jsonResponse({ outcome: ApiStartPurchaseOutcome.Pending, purchase: pendingPurchase }, 201);
      }
      return jsonResponse({
        ...pendingPurchase,
        status: PurchaseStatus.Paid,
        paidAt: "2026-05-01T12:01:00.000Z",
      });
    };

    const started = await startPurchase({ themeId: "love-notes" }, { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch });
    const polled = await fetchPurchaseStatus("pur-1", { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch });

    expect(started).toEqual({ outcome: ApiStartPurchaseOutcome.Pending, purchase: pendingPurchase });
    expect(polled.status).toBe(PurchaseStatus.Paid);
    expect(calls).toEqual([
      { url: `${BASE_URL}/v1/billing/purchases`, method: "POST", body: { themeId: "love-notes" } },
      { url: `${BASE_URL}/v1/billing/purchases/pur-1`, method: "GET", body: undefined },
    ]);
  });
});

describe("Upload endpoints", () => {
  test("presignPlanPhoto posts to POST /v1/uploads/plan-photo with Bearer token", async () => {
    const captured: { url: string; auth: string | null; body: unknown } = {
      url: "",
      auth: null,
      body: undefined,
    };
    const fakeFetch: FetchLike = async (input, init) => {
      captured.url = String(input);
      captured.auth = new Headers(init?.headers).get("authorization");
      captured.body = JSON.parse(String(init?.body ?? "{}"));
      return jsonResponse({
        uploadUrl: "https://acct.r2.cloudflarestorage.com/bucket/plans/1/p.jpg?sig=1",
        publicUrl: "https://media.sayyesly.site/plans/1/p.jpg",
        contentType: "image/jpeg",
      });
    };

    const presigned = await presignPlanPhoto(
      { contentType: "image/jpeg", size: 102400 },
      { baseUrl: BASE_URL, token: "jwt", fetch: fakeFetch },
    );

    expect(captured).toEqual({
      url: `${BASE_URL}/v1/uploads/plan-photo`,
      auth: "Bearer jwt",
      body: { contentType: "image/jpeg", size: 102400 },
    });
    expect(presigned.publicUrl).toBe("https://media.sayyesly.site/plans/1/p.jpg");
  });

  test("presignBoothStrip and commitBoothStrip post discriminated actions to POST /v1/invites/{slug}/booth-strip", async () => {
    const bodies: { url: string; body: unknown }[] = [];
    const fakeFetch: FetchLike = async (input, init) => {
      const parsed = JSON.parse(String(init?.body ?? "{}")) as { action?: string; publicUrl?: string };
      bodies.push({ url: String(input), body: parsed });
      if (parsed.action === "presign") {
        return jsonResponse({
          uploadUrl: "https://acct.r2.cloudflarestorage.com/bucket/strips/inv-1/s.jpg?sig=1",
          publicUrl: "https://media.sayyesly.site/strips/inv-1/s.jpg",
          contentType: "image/jpeg",
        });
      }
      return jsonResponse({ boothStripUrl: parsed.publicUrl });
    };

    const presigned = await presignBoothStrip(
      "dinner-friday",
      { contentType: "image/jpeg", size: 204800 },
      { baseUrl: BASE_URL, fetch: fakeFetch },
    );
    const committed = await commitBoothStrip(
      "dinner-friday",
      { publicUrl: presigned.publicUrl },
      { baseUrl: BASE_URL, fetch: fakeFetch },
    );

    expect(committed).toEqual({ boothStripUrl: "https://media.sayyesly.site/strips/inv-1/s.jpg" });
    expect(bodies).toEqual([
      {
        url: `${BASE_URL}/v1/invites/dinner-friday/booth-strip`,
        body: { action: "presign", contentType: "image/jpeg", size: 204800 },
      },
      {
        url: `${BASE_URL}/v1/invites/dinner-friday/booth-strip`,
        body: { action: "commit", publicUrl: "https://media.sayyesly.site/strips/inv-1/s.jpg" },
      },
    ]);
  });
});
