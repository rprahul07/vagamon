import { config } from "./config";
import { supabase } from "./supabase";

/** The shape every endpoint wraps its payload in. */
interface Envelope<T> {
  success: boolean;
  data: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
  error?: { code: string; message: string; details?: unknown };
}

/**
 * An error carrying the API's own code, so callers can branch on the cause
 * (PAYMENT_NOT_CONFIGURED, BOOKING_NOT_AVAILABLE…) instead of matching on
 * message text.
 */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

function buildUrl(path: string, query?: Query): string {
  const url = new URL(config.apiBaseUrl + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/**
 * Attaches the current Supabase access token when there is a session.
 *
 * Read endpoints use optional auth — they work signed-out and merely gain
 * personalisation (isFavorite) when a token is present — so a missing session
 * is not an error here.
 */
async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  options: { query?: Query; body?: unknown; headers?: Record<string, string> } = {},
): Promise<Envelope<T>> {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(await authHeaders()),
    ...options.headers,
  };
  let res: Response;
  let text: string;
  try {
    res = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    text = await res.text();
  } catch {
    throw new ApiError("NETWORK", "We couldn't reach the server. Check your connection and try again.", 0);
  }

  // A 204 or an empty body is still a success; don't blow up parsing it.
  let json: Envelope<T>;
  try {
    json = text ? (JSON.parse(text) as Envelope<T>) : { success: res.ok, data: undefined as T };
  } catch {
    // Not from the API itself, e.g. the web server's own error page.
    throw new ApiError("UNKNOWN", "The server had a problem. Please try again in a minute.", res.status);
  }

  if (!res.ok || json.success === false) {
    throw new ApiError(
      json.error?.code ?? "UNKNOWN",
      json.error?.message ?? `Request failed (${res.status})`,
      res.status,
      json.error?.details,
    );
  }
  return json;
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>("GET", path, { query }).then((r) => r.data),

  /** Returns the envelope so callers can read `pagination`. */
  getPage: <T>(path: string, query?: Query) => request<T>("GET", path, { query }),

  post: <T>(path: string, body?: unknown, headers?: Record<string, string>) =>
    request<T>("POST", path, { body, headers }).then((r) => r.data),

  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, { body }).then((r) => r.data),

  del: <T>(path: string) => request<T>("DELETE", path).then((r) => r.data),
};

/**
 * A stable key for the Idempotency-Key header.
 *
 * The booking endpoint keys off it so a double-submitted "Request to book"
 * can't create two reservations — the retry returns the first booking.
 */
export function idempotencyKey(): string {
  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
