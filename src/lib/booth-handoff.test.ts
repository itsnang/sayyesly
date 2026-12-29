import { describe, expect, test } from "bun:test";
import {
  BOOTH_HANDOFF_DB_NAME,
  BOOTH_HANDOFF_MAX_DATA_URL_BYTES,
  BOOTH_HANDOFF_QUERY_PARAM,
  BOOTH_HANDOFF_QUERY_VALUE,
  BOOTH_HANDOFF_RECORD_KEY,
  BOOTH_HANDOFF_STORAGE_KEY,
  BOOTH_HANDOFF_STORE_NAME,
  BoothStripMimeType,
  clearPendingBoothStrip,
  consumePendingBoothStrip,
  dataUrlToImageFile,
  readPendingBoothStrip,
  savePendingBoothStrip,
  validatePendingBoothStrip,
  type PendingBoothStrip,
  type SessionStorageLike,
} from "./booth-handoff";

const PNG_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const JPEG_DATA_URL =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==";
const WEBP_DATA_URL = "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=";

const VALID_STRIP: PendingBoothStrip = {
  dataUrl: PNG_DATA_URL,
  frameId: "thermal-receipt",
  createdAt: 1_735_460_000_000,
};

function memorySessionStorage(initial: Record<string, string> = {}): SessionStorageLike & { dump: () => Map<string, string> } {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    dump: () => new Map(map),
  };
}

function throwingSessionStorage(): SessionStorageLike {
  return {
    getItem: () => {
      throw new Error("storage blocked");
    },
    setItem: () => {
      throw new Error("quota exceeded");
    },
    removeItem: () => {
      throw new Error("storage blocked");
    },
  };
}

function createFakeIndexedDb(): { factory: IDBFactory; records: Map<string, unknown> } {
  const records = new Map<string, unknown>();
  let storeCreated = false;

  const factory = {
    open: (name: string) => {
      expect(name).toBe(BOOTH_HANDOFF_DB_NAME);
      const req: {
        result?: unknown;
        error?: DOMException | null;
        onupgradeneeded: ((ev: Event) => void) | null;
        onsuccess: ((ev: Event) => void) | null;
        onerror: ((ev: Event) => void) | null;
      } = {
        onupgradeneeded: null,
        onsuccess: null,
        onerror: null,
      };

      const db = {
        objectStoreNames: {
          contains: (storeName: string) => storeCreated && storeName === BOOTH_HANDOFF_STORE_NAME,
        },
        createObjectStore: (storeName: string) => {
          expect(storeName).toBe(BOOTH_HANDOFF_STORE_NAME);
          storeCreated = true;
          return {};
        },
        transaction: (storeName: string) => {
          expect(storeName).toBe(BOOTH_HANDOFF_STORE_NAME);
          const tx: {
            oncomplete: ((ev: Event) => void) | null;
            onerror: ((ev: Event) => void) | null;
            onabort: ((ev: Event) => void) | null;
            objectStore: () => {
              get: (key: string) => { result?: unknown; onsuccess: ((ev: Event) => void) | null; onerror: ((ev: Event) => void) | null };
              put: (value: unknown, key: string) => { onsuccess: ((ev: Event) => void) | null; onerror: ((ev: Event) => void) | null };
              delete: (key: string) => { onsuccess: ((ev: Event) => void) | null; onerror: ((ev: Event) => void) | null };
            };
          } = {
            oncomplete: null,
            onerror: null,
            onabort: null,
            objectStore: () => ({
              get: (key: string) => {
                const op: { result?: unknown; onsuccess: ((ev: Event) => void) | null; onerror: ((ev: Event) => void) | null } = {
                  onsuccess: null,
                  onerror: null,
                };
                queueMicrotask(() => {
                  op.result = records.get(key);
                  op.onsuccess?.(new Event("success"));
                  tx.oncomplete?.(new Event("complete"));
                });
                return op;
              },
              put: (value: unknown, key: string) => {
                const op: { onsuccess: ((ev: Event) => void) | null; onerror: ((ev: Event) => void) | null } = {
                  onsuccess: null,
                  onerror: null,
                };
                queueMicrotask(() => {
                  records.set(key, value);
                  op.onsuccess?.(new Event("success"));
                  tx.oncomplete?.(new Event("complete"));
                });
                return op;
              },
              delete: (key: string) => {
                const op: { onsuccess: ((ev: Event) => void) | null; onerror: ((ev: Event) => void) | null } = {
                  onsuccess: null,
                  onerror: null,
                };
                queueMicrotask(() => {
                  records.delete(key);
                  op.onsuccess?.(new Event("success"));
                  tx.oncomplete?.(new Event("complete"));
                });
                return op;
              },
            }),
          };
          return tx;
        },
        close: () => {},
      };

      queueMicrotask(() => {
        req.result = db;
        if (!storeCreated) {
          req.onupgradeneeded?.(new Event("upgradeneeded"));
        }
        req.onsuccess?.(new Event("success"));
      });

      return req;
    },
  } as unknown as IDBFactory;

  return { factory, records };
}

describe("booth-handoff constants", () => {
  test("defines the agreed query parameter, value, and byte cap", () => {
    expect(BOOTH_HANDOFF_QUERY_PARAM).toBe("from");
    expect(BOOTH_HANDOFF_QUERY_VALUE).toBe("booth");
    expect(BOOTH_HANDOFF_MAX_DATA_URL_BYTES).toBe(1_500_000);
  });
});

describe("validatePendingBoothStrip", () => {
  test("accepts valid PNG, JPEG, and WebP pending strips and omits stray properties", () => {
    const withExtra = { ...VALID_STRIP, caption: "should not survive" };
    expect(validatePendingBoothStrip(withExtra)).toEqual(VALID_STRIP);
    expect(validatePendingBoothStrip({ ...VALID_STRIP, dataUrl: JPEG_DATA_URL })).toEqual({
      ...VALID_STRIP,
      dataUrl: JPEG_DATA_URL,
    });
    expect(validatePendingBoothStrip({ ...VALID_STRIP, dataUrl: WEBP_DATA_URL })).toEqual({
      ...VALID_STRIP,
      dataUrl: WEBP_DATA_URL,
    });
  });

  test("rejects SVG, HTML, GIF, non-data URLs, corrupt base64, and oversized payloads", () => {
    const badUrls = [
      "data:image/svg+xml;base64,PHN2Zy8+",
      "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
      "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
      "https://example.com/strip.png",
      "javascript:alert(1)",
      "data:image/png;base64,",
      "data:image/png;base64,not!valid*base64==",
      "data:image/png;base64,abc",
      `data:image/png;base64,${"A".repeat(BOOTH_HANDOFF_MAX_DATA_URL_BYTES)}`,
    ];

    for (const dataUrl of badUrls) {
      expect(validatePendingBoothStrip({ ...VALID_STRIP, dataUrl })).toBeNull();
    }
  });

  test("rejects malformed shapes, invalid frameId, and invalid createdAt", () => {
    expect(validatePendingBoothStrip(null)).toBeNull();
    expect(validatePendingBoothStrip("nope")).toBeNull();
    expect(validatePendingBoothStrip([])).toBeNull();
    expect(validatePendingBoothStrip({ ...VALID_STRIP, frameId: "" })).toBeNull();
    expect(validatePendingBoothStrip({ ...VALID_STRIP, frameId: "bad frame/id" })).toBeNull();
    expect(validatePendingBoothStrip({ ...VALID_STRIP, createdAt: 0 })).toBeNull();
    expect(validatePendingBoothStrip({ ...VALID_STRIP, createdAt: -10 })).toBeNull();
    expect(validatePendingBoothStrip({ ...VALID_STRIP, createdAt: Number.NaN })).toBeNull();
  });
});

describe("dataUrlToImageFile", () => {
  test("converts valid PNG, JPEG, and WebP data URLs into File instances", async () => {
    const pngFile = dataUrlToImageFile(PNG_DATA_URL, "cafe-strip.png");
    expect(pngFile).not.toBeNull();
    expect(pngFile?.type).toBe(BoothStripMimeType.Png);
    expect(pngFile?.name).toBe("cafe-strip.png");
    expect(pngFile?.size).toBe(68);
    expect(new Uint8Array(await pngFile!.arrayBuffer()).slice(0, 4)).toEqual(new Uint8Array([0x89, 0x50, 0x4e, 0x47]));

    const jpegFile = dataUrlToImageFile(JPEG_DATA_URL);
    expect(jpegFile?.type).toBe(BoothStripMimeType.Jpeg);
    expect(jpegFile?.name).toBe("photostrip.jpg");
    expect((jpegFile?.size ?? 0) > 0).toBe(true);

    const webpFile = dataUrlToImageFile(WEBP_DATA_URL);
    expect(webpFile?.type).toBe(BoothStripMimeType.Webp);
    expect(webpFile?.name).toBe("photostrip.webp");
    expect((webpFile?.size ?? 0) > 0).toBe(true);
  });

  test("rejects SVG, HTML, corrupt, and oversized data URLs", () => {
    expect(dataUrlToImageFile("data:image/svg+xml;base64,PHN2Zy8+", "evil.svg")).toBeNull();
    expect(dataUrlToImageFile("data:text/html;base64,PGh0bWw+PC9odG1sPg==", "evil.html")).toBeNull();
    expect(dataUrlToImageFile("data:image/png;base64,***corrupt***", "bad.png")).toBeNull();
    expect(dataUrlToImageFile(`data:image/png;base64,${"A".repeat(BOOTH_HANDOFF_MAX_DATA_URL_BYTES)}`, "big.png")).toBeNull();
  });
});

describe("pending booth strip storage", () => {
  test("saves, reads, consumes, and clears via sessionStorage fallback when IndexedDB is unavailable", async () => {
    const session = memorySessionStorage();
    const opts = { indexedDb: null, sessionStorage: session };

    expect(await savePendingBoothStrip(VALID_STRIP, opts)).toBe(true);
    expect(session.dump().has(BOOTH_HANDOFF_STORAGE_KEY)).toBe(true);
    expect(await readPendingBoothStrip(opts)).toEqual(VALID_STRIP);

    expect(await consumePendingBoothStrip(opts)).toEqual(VALID_STRIP);
    expect(await readPendingBoothStrip(opts)).toBeNull();
    expect(session.dump().has(BOOTH_HANDOFF_STORAGE_KEY)).toBe(false);

    expect(await savePendingBoothStrip(VALID_STRIP, opts)).toBe(true);
    await clearPendingBoothStrip(opts);
    expect(await readPendingBoothStrip(opts)).toBeNull();
  });

  test("uses IndexedDB as primary store when available and clears it on consume", async () => {
    const idb = createFakeIndexedDb();
    const session = memorySessionStorage();
    const opts = { indexedDb: idb.factory, sessionStorage: session };

    expect(await savePendingBoothStrip(VALID_STRIP, opts)).toBe(true);
    expect(idb.records.get(BOOTH_HANDOFF_RECORD_KEY)).toEqual(VALID_STRIP);
    expect(session.dump().size).toBe(0);

    expect(await readPendingBoothStrip(opts)).toEqual(VALID_STRIP);
    expect(await consumePendingBoothStrip(opts)).toEqual(VALID_STRIP);
    expect(idb.records.size).toBe(0);
    expect(await readPendingBoothStrip(opts)).toBeNull();
  });

  test("falls back to sessionStorage when IndexedDB open throws", async () => {
    const brokenIdb = {
      open: () => {
        throw new Error("IndexedDB disabled");
      },
    } as unknown as IDBFactory;
    const session = memorySessionStorage();
    const opts = { indexedDb: brokenIdb, sessionStorage: session };

    expect(await savePendingBoothStrip(VALID_STRIP, opts)).toBe(true);
    expect(await readPendingBoothStrip(opts)).toEqual(VALID_STRIP);
    expect(await consumePendingBoothStrip(opts)).toEqual(VALID_STRIP);
    expect(await readPendingBoothStrip(opts)).toBeNull();
  });

  test("refuses to save invalid payloads and ignores corrupt stored entries", async () => {
    const session = memorySessionStorage();
    const opts = { indexedDb: null, sessionStorage: session };

    expect(await savePendingBoothStrip({ ...VALID_STRIP, dataUrl: "data:image/svg+xml;base64,PHN2Zy8+" }, opts)).toBe(false);
    expect(session.dump().size).toBe(0);

    session.setItem(BOOTH_HANDOFF_STORAGE_KEY, "{not-json");
    expect(await readPendingBoothStrip(opts)).toBeNull();

    session.setItem(
      BOOTH_HANDOFF_STORAGE_KEY,
      JSON.stringify({ ...VALID_STRIP, dataUrl: "data:text/html;base64,PGgxPmhpPC9oMT4=" }),
    );
    expect(await readPendingBoothStrip(opts)).toBeNull();
  });

  test("degrades cleanly to false/null without throwing when all storage throws", async () => {
    const brokenIdb = {
      open: () => {
        throw new Error("IndexedDB denied");
      },
    } as unknown as IDBFactory;
    const opts = { indexedDb: brokenIdb, sessionStorage: throwingSessionStorage() };

    expect(await savePendingBoothStrip(VALID_STRIP, opts)).toBe(false);
    expect(await readPendingBoothStrip(opts)).toBeNull();
    expect(await consumePendingBoothStrip(opts)).toBeNull();
    await expect(clearPendingBoothStrip(opts)).resolves.toBeUndefined();
  });
});
