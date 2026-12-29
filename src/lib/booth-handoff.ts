// Browser-only handoff for carrying one printed photostrip from `/booth` into
// `/dashboard/invites/new?from=booth` (even across Telegram login redirects)
// without uploading raw booth photos to any server.
// Lives in `src/lib/` so `photobooth` and `invites` slices never import each other.

import type { EnumValue } from "@/lib/enums";

export const BOOTH_HANDOFF_QUERY_PARAM = "from";
export const BOOTH_HANDOFF_QUERY_VALUE = "booth";
export const BOOTH_HANDOFF_MAX_DATA_URL_BYTES = 1_500_000;

export const BOOTH_HANDOFF_DB_NAME = "sayyesly-booth-handoff";
export const BOOTH_HANDOFF_STORE_NAME = "pending-strip";
export const BOOTH_HANDOFF_RECORD_KEY = "latest";
export const BOOTH_HANDOFF_STORAGE_KEY = "sayyesly:booth-handoff:v1";

const BOOTH_HANDOFF_DB_VERSION = 1;
const FRAME_ID_RE = /^[a-z0-9_-]{1,64}$/i;
const IMAGE_DATA_URL_RE = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** Raster image formats permitted for a photostrip handoff payload (never SVG or HTML). */
export const BoothStripMimeType = {
  Png: "image/png",
  Jpeg: "image/jpeg",
  Webp: "image/webp",
} as const;
export type BoothStripMimeType = EnumValue<typeof BoothStripMimeType>;

const MIME_EXTENSIONS: Record<BoothStripMimeType, string> = {
  [BoothStripMimeType.Png]: "png",
  [BoothStripMimeType.Jpeg]: "jpg",
  [BoothStripMimeType.Webp]: "webp",
};

export type PendingBoothStrip = {
  dataUrl: string;
  frameId: string;
  createdAt: number;
};

export type SessionStorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type BoothHandoffStorageOptions = {
  indexedDb?: IDBFactory | null | undefined;
  sessionStorage?: SessionStorageLike | null | undefined;
};

type ParsedImageDataUrl = {
  mimeType: BoothStripMimeType;
  bytes: Uint8Array<ArrayBuffer>;
};

function isAllowedMimeType(value: string): value is BoothStripMimeType {
  return value === BoothStripMimeType.Png || value === BoothStripMimeType.Jpeg || value === BoothStripMimeType.Webp;
}

function decodeBase64(base64: string): Uint8Array<ArrayBuffer> | null {
  if (base64.length === 0 || base64.length % 4 !== 0) return null;
  try {
    const binary = atob(base64);
    if (binary.length === 0) return null;
    const bytes = new Uint8Array(new ArrayBuffer(binary.length));
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function parseImageDataUrl(dataUrl: string): ParsedImageDataUrl | null {
  if (typeof dataUrl !== "string" || dataUrl.length === 0 || dataUrl.length > BOOTH_HANDOFF_MAX_DATA_URL_BYTES) {
    return null;
  }
  const match = IMAGE_DATA_URL_RE.exec(dataUrl);
  const rawMime = match?.[1];
  const base64 = match?.[2];
  if (!rawMime || !base64 || !isAllowedMimeType(rawMime)) return null;

  const bytes = decodeBase64(base64);
  if (!bytes) return null;
  return { mimeType: rawMime, bytes };
}

/** Validates an untrusted pending strip record, returning a clean object or `null`. */
export function validatePendingBoothStrip(input: unknown): PendingBoothStrip | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  const candidate = input as Record<string, unknown>;
  const { dataUrl, frameId, createdAt } = candidate;

  if (typeof frameId !== "string" || !FRAME_ID_RE.test(frameId)) return null;
  if (typeof createdAt !== "number" || !Number.isFinite(createdAt) || createdAt <= 0) return null;
  if (typeof dataUrl !== "string" || !parseImageDataUrl(dataUrl)) return null;

  return { dataUrl, frameId, createdAt };
}

/**
 * Converts a validated PNG/JPEG/WebP data URL into a `File` suitable for the
 * Creator's image upload pipeline. Rejects SVG, HTML, oversized, or corrupt inputs.
 */
export function dataUrlToImageFile(dataUrl: string, filename?: string): File | null {
  const parsed = parseImageDataUrl(dataUrl);
  if (!parsed) return null;
  const trimmed = filename?.trim();
  const resolvedName = trimmed && trimmed.length > 0 ? trimmed : `photostrip.${MIME_EXTENSIONS[parsed.mimeType]}`;
  try {
    return new File([parsed.bytes], resolvedName, { type: parsed.mimeType });
  } catch {
    return null;
  }
}

function resolveIndexedDb(options?: BoothHandoffStorageOptions): IDBFactory | null {
  if (options && "indexedDb" in options) return options.indexedDb ?? null;
  if (typeof globalThis === "undefined") return null;
  try {
    return globalThis.indexedDB ?? null;
  } catch {
    return null;
  }
}

function resolveSessionStorage(options?: BoothHandoffStorageOptions): SessionStorageLike | null {
  if (options && "sessionStorage" in options) return options.sessionStorage ?? null;
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function openHandoffDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = factory.open(BOOTH_HANDOFF_DB_NAME, BOOTH_HANDOFF_DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(BOOTH_HANDOFF_STORE_NAME)) {
        db.createObjectStore(BOOTH_HANDOFF_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed"));
    request.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
}

async function idbPut(factory: IDBFactory, value: PendingBoothStrip): Promise<boolean> {
  let db: IDBDatabase | null = null;
  try {
    db = await openHandoffDb(factory);
    const activeDb = db;
    await new Promise<void>((resolve, reject) => {
      const tx = activeDb.transaction(BOOTH_HANDOFF_STORE_NAME, "readwrite");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB write failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB write aborted"));
      const req = tx.objectStore(BOOTH_HANDOFF_STORE_NAME).put(value, BOOTH_HANDOFF_RECORD_KEY);
      req.onerror = () => reject(req.error ?? new Error("IndexedDB put failed"));
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

async function idbGet(factory: IDBFactory): Promise<{ ok: true; value: unknown } | { ok: false }> {
  let db: IDBDatabase | null = null;
  try {
    db = await openHandoffDb(factory);
    const activeDb = db;
    const value = await new Promise<unknown>((resolve, reject) => {
      const tx = activeDb.transaction(BOOTH_HANDOFF_STORE_NAME, "readonly");
      const req = tx.objectStore(BOOTH_HANDOFF_STORE_NAME).get(BOOTH_HANDOFF_RECORD_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error("IndexedDB get failed"));
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB read failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB read aborted"));
    });
    return { ok: true, value };
  } catch {
    return { ok: false };
  } finally {
    db?.close();
  }
}

async function idbDelete(factory: IDBFactory): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openHandoffDb(factory);
    const activeDb = db;
    await new Promise<void>((resolve, reject) => {
      const tx = activeDb.transaction(BOOTH_HANDOFF_STORE_NAME, "readwrite");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB delete aborted"));
      const req = tx.objectStore(BOOTH_HANDOFF_STORE_NAME).delete(BOOTH_HANDOFF_RECORD_KEY);
      req.onerror = () => reject(req.error ?? new Error("IndexedDB delete failed"));
    });
  } catch {
    // Restricted WebViews or private browsing can block IndexedDB access.
  } finally {
    db?.close();
  }
}

function writeSessionFallback(storage: SessionStorageLike | null, value: PendingBoothStrip): boolean {
  if (!storage) return false;
  try {
    storage.setItem(BOOTH_HANDOFF_STORAGE_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function readSessionFallback(storage: SessionStorageLike | null): PendingBoothStrip | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(BOOTH_HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    return validatePendingBoothStrip(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function clearSessionFallback(storage: SessionStorageLike | null): void {
  if (!storage) return;
  try {
    storage.removeItem(BOOTH_HANDOFF_STORAGE_KEY);
  } catch {
    // Restricted WebViews or private browsing can block sessionStorage access.
  }
}

/** Stores a single validated photostrip in IndexedDB (falling back to sessionStorage). */
export async function savePendingBoothStrip(strip: PendingBoothStrip, options?: BoothHandoffStorageOptions): Promise<boolean> {
  const valid = validatePendingBoothStrip(strip);
  if (!valid) return false;

  const idb = resolveIndexedDb(options);
  const session = resolveSessionStorage(options);

  if (idb && (await idbPut(idb, valid))) {
    clearSessionFallback(session);
    return true;
  }
  return writeSessionFallback(session, valid);
}

/** Reads and validates the pending photostrip without clearing it. */
export async function readPendingBoothStrip(options?: BoothHandoffStorageOptions): Promise<PendingBoothStrip | null> {
  const idb = resolveIndexedDb(options);
  if (idb) {
    const result = await idbGet(idb);
    if (result.ok && result.value !== undefined) {
      return validatePendingBoothStrip(result.value);
    }
  }
  return readSessionFallback(resolveSessionStorage(options));
}

/** Removes any pending photostrip from IndexedDB and sessionStorage. Never throws. */
export async function clearPendingBoothStrip(options?: BoothHandoffStorageOptions): Promise<void> {
  const idb = resolveIndexedDb(options);
  if (idb) {
    await idbDelete(idb);
  }
  clearSessionFallback(resolveSessionStorage(options));
}

/** Reads the pending photostrip and immediately clears storage so refreshes never re-trigger. */
export async function consumePendingBoothStrip(options?: BoothHandoffStorageOptions): Promise<PendingBoothStrip | null> {
  const strip = await readPendingBoothStrip(options);
  await clearPendingBoothStrip(options);
  return strip;
}
