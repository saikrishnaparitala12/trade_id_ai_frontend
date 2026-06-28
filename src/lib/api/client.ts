import type { ApiUser, AuthResponse } from "./types";

type ApiEnvelope<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

type RequestOptions = Omit<RequestInit, "body"> & {
  auth?: boolean;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  skipRefresh?: boolean;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const accessTokenKey = "tradeiq_access_token";
const refreshTokenKey = "tradeiq_refresh_token";
const userKey = "tradeiq_user";

export const apiBaseUrl =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:3000/api";

const isDev = import.meta.env.DEV;

export const isBrowser = () => typeof window !== "undefined";

export function getAccessToken() {
  return isBrowser() ? window.localStorage.getItem(accessTokenKey) : null;
}

export function getRefreshToken() {
  return isBrowser() ? window.localStorage.getItem(refreshTokenKey) : null;
}

export function hasAccessToken() {
  return Boolean(getAccessToken());
}

export function getStoredUser(): ApiUser | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(userKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ApiUser;
  } catch {
    return null;
  }
}

export function setAuthSession(auth: AuthResponse) {
  if (!isBrowser()) return;
  window.localStorage.setItem(accessTokenKey, auth.accessToken);
  window.localStorage.setItem(refreshTokenKey, auth.refreshToken);
  window.localStorage.setItem(userKey, JSON.stringify(auth.user));
}

export function updateStoredUser(user: ApiUser) {
  if (!isBrowser()) return;
  window.localStorage.setItem(userKey, JSON.stringify(user));
}

export function clearAuthSession() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(accessTokenKey);
  window.localStorage.removeItem(refreshTokenKey);
  window.localStorage.removeItem(userKey);
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  if (isDev) {
    console.log(`[API Request] ${options.method ?? "GET"} ${path}`, options.body || "");
  }

  let response: Response;
  try {
    response = await fetchWithAuth(path, options);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // This catches actual network failures (DNS, Offline, Backend Down)
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      `Could not connect to the API. Verify that the backend is running at ${apiBaseUrl} and check for CORS issues.`
    );
  }

  if (response.status === 204) return { data: undefined as T };

  // Robust JSON parsing to handle non-JSON error responses (like 502/504 pages)
  const contentType = response.headers.get("content-type");
  let payload: any = null;
  if (contentType?.includes("application/json")) {
    payload = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "Unknown error");
    payload = { error: { message: text.slice(0, 100) } };
  }

  if (!response.ok) {
    // Backend sends { success: false, message: "...", statusCode: N }
    const msg =
      payload?.message ||
      payload?.error?.message ||
      payload?.error ||
      "Something went wrong. Please try again.";
    throw new ApiError(
      response.status,
      payload?.error?.code ?? payload?.code ?? "API_ERROR",
      msg,
      payload?.error?.details,
    );
  }

  return (payload?.data !== undefined ? { data: payload.data } : payload) as ApiEnvelope<T>;
}

export async function apiData<T>(path: string, options: RequestOptions = {}) {
  const response = await apiRequest<T>(path, options);
  return response.data;
}

async function fetchWithAuth(path: string, options: RequestOptions) {
  const auth = options.auth !== false;
  let response = await rawFetch(path, options, auth ? getAccessToken() : null);

  if (response.status === 401 && auth && !options.skipRefresh && getRefreshToken()) {
    try {
      const refreshed = await refreshAccessToken();
      response = await rawFetch(path, options, refreshed);
    } catch {
      clearAuthSession();
    }
  }

  return response;
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new ApiError(401, "UNAUTHORIZED", "Missing refresh token");
  const response = await apiData<{ accessToken: string }>("/auth/refresh", {
    method: "POST",
    auth: false,
    skipRefresh: true,
    body: { refreshToken },
  });
  if (isBrowser()) window.localStorage.setItem(accessTokenKey, response.accessToken);
  return response.accessToken;
}

function rawFetch(path: string, options: RequestOptions, token: string | null) {
  const url = new URL(path.replace(/^\//, ""), `${apiBaseUrl}/`);
  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(url, {
    ...options,
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? options.body
          : JSON.stringify(options.body),
  });
}
