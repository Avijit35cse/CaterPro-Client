import { API_BASE_URL, getAuthToken } from "@/lib/auth-client";

export type ApiErrorDetail = {
  readonly field: string;
  readonly message: string;
};

export type ApiPaginationMeta = {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
};

export type ApiMeta = {
  readonly pagination?: ApiPaginationMeta;
};

export type ApiResult<T> =
  | { readonly ok: true; readonly data: T; readonly meta?: ApiMeta }
  | {
      readonly ok: false;
      readonly status: number;
      readonly code: string;
      readonly message: string;
      readonly details?: readonly ApiErrorDetail[];
    };

export type ApiRequestOptions = {
  readonly method?: "GET" | "POST" | "PATCH" | "DELETE";
  readonly body?: unknown;
  readonly query?: Readonly<Record<string, string | number | boolean | undefined>>;
  readonly authenticated?: boolean;
  readonly headers?: Readonly<Record<string, string>>;
};

function buildUrl(
  path: string,
  query?: ApiRequestOptions["query"],
): string {
  const url = new URL(`${API_BASE_URL.replace(/\/$/, "")}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "" && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

function parseErrorPayload(
  payload: unknown,
  status: number,
): Extract<ApiResult<never>, { ok: false }> {
  const root =
    typeof payload === "object" && payload !== null
      ? (payload as Record<string, unknown>)
      : {};
  const error =
    typeof root.error === "object" && root.error !== null
      ? (root.error as Record<string, unknown>)
      : {};
  const message =
    typeof error.message === "string" && error.message.length > 0
      ? error.message
      : `The service returned HTTP ${status}.`;
  const code = typeof error.code === "string" ? error.code : "REQUEST_FAILED";
  const details = Array.isArray(error.details)
    ? (error.details as ApiErrorDetail[])
    : undefined;

  return {
    ok: false,
    status,
    code,
    message,
    ...(details && details.length > 0 ? { details } : {}),
  };
}

/**
 * Calls the documented `/api/v1` envelope using a fresh Better Auth JWT when
 * authenticated. Errors are returned as typed results; callers decide how to
 * present them and never treat a redirect/callback as payment success.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const {
    method = "GET",
    body,
    query,
    authenticated = true,
    headers: extraHeaders,
  } = options;

  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...extraHeaders,
    };

    if (authenticated) {
      const token = await getAuthToken();
      if (!token) {
        return {
          ok: false,
          status: 401,
          code: "UNAUTHORIZED",
          message: "Your session is unavailable. Please log in again.",
        };
      }
      headers.Authorization = `Bearer ${token}`;
    }

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: "include",
      cache: "no-store",
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    if (response.status === 204) {
      return { ok: true, data: undefined as T };
    }

    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      return parseErrorPayload(payload, response.status);
    }

    const root =
      typeof payload === "object" && payload !== null
        ? (payload as Record<string, unknown>)
        : null;
    if (
      !root ||
      root.success !== true ||
      !("data" in root) ||
      root.data === undefined
    ) {
      return {
        ok: false,
        status: response.status,
        code: "INVALID_RESPONSE",
        message: "The service returned an unexpected response.",
      };
    }

    const meta =
      typeof root.meta === "object" && root.meta !== null
        ? (root.meta as ApiMeta)
        : undefined;
    return {
      ok: true,
      data: root.data as T,
      ...(meta ? { meta } : {}),
    };
  } catch {
    return {
      ok: false,
      status: 0,
      code: "NETWORK_ERROR",
      message: "Could not reach the CaterPro service. Please try again.",
    };
  }
}

export function getApi<T>(
  path: string,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResult<T>> {
  return apiRequest<T>(path, { ...options, method: "GET" });
}

/** Fetches an authenticated binary document (for example a Server-generated PDF). */
export async function getApiFile(
  path: string,
  options: { readonly authenticated?: boolean } = {},
): Promise<ApiResult<Blob>> {
  const { authenticated = true } = options;

  try {
    const headers: Record<string, string> = {
      Accept: "application/pdf, application/octet-stream",
    };
    if (authenticated) {
      const token = await getAuthToken();
      if (!token) {
        return {
          ok: false,
          status: 401,
          code: "UNAUTHORIZED",
          message: "Your session is unavailable. Please log in again.",
        };
      }
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(buildUrl(path), {
      method: "GET",
      headers,
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) {
      const payload: unknown = await response.json().catch(() => null);
      return parseErrorPayload(payload, response.status);
    }

    return { ok: true, data: await response.blob() };
  } catch {
    return {
      ok: false,
      status: 0,
      code: "NETWORK_ERROR",
      message: "Could not reach the CaterPro service. Please try again.",
    };
  }
}

export function postApi<T>(
  path: string,
  body?: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResult<T>> {
  return apiRequest<T>(path, { ...options, method: "POST", body });
}

export function patchApi<T>(
  path: string,
  body: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResult<T>> {
  return apiRequest<T>(path, { ...options, method: "PATCH", body });
}

export function deleteApi<T>(
  path: string,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResult<T>> {
  return apiRequest<T>(path, { ...options, method: "DELETE" });
}

/** Converts a failed API result into a human-readable message including field details. */
export function describeApiError(
  result: Extract<ApiResult<never>, { ok: false }>,
): string {
  if (!result.details || result.details.length === 0) return result.message;
  const details = result.details
    .map((detail) => `${detail.field}: ${detail.message}`)
    .join(" ");
  return `${result.message} ${details}`;
}
