import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { DASHBOARD_OVERVIEW_PATHS } from "@/lib/dashboard-routes";

/**
 * Public browser-facing origin. In production this is the Client origin;
 * Next.js rewrites `/api/*` from this origin to the Express Server so
 * Better Auth cookies remain first-party.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  plugins: [jwtClient()],
});

export type AuthRole = "Customer" | "Catering Manager" | "Admin";

export type AuthProfile = {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: AuthRole;
  readonly profileSummary?: Readonly<Record<string, unknown>>;
};

/**
 * Better Auth's JWT plugin exposes GET /api/auth/token for an authenticated
 * session. Express verifies the returned JWT through the JWKS endpoint.
 */
export async function getAuthToken(): Promise<string | null> {
  const { data, error } = await authClient.$fetch<{ token: string }>("/token", {
    method: "GET",
  });

  if (error || !data?.token) {
    return null;
  }

  return data.token;
}

/**
 * Loads the MongoDB-backed identity and role context via the documented
 * GET /api/v1/me endpoint using a freshly obtained Better Auth JWT.
 */
export async function getAuthProfile(token: string): Promise<AuthProfile> {
  const response = await fetch(`${API_BASE_URL}/api/v1/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    credentials: "include",
    cache: "no-store",
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = body as { error?: { message?: unknown } } | null;
    const message = errorBody?.error?.message;
    throw new Error(
      typeof message === "string" && message.length > 0
        ? message
        : "Unable to load your account details.",
    );
  }

  const payload = body as { data?: AuthProfile } | null;
  if (
    !payload?.data ||
    typeof payload.data.id !== "string" ||
    typeof payload.data.role !== "string"
  ) {
    throw new Error("Your account details could not be read.");
  }

  return payload.data;
}

export function getDashboardHrefForRole(role: AuthRole | null): string {
  switch (role) {
    case "Catering Manager":
      return DASHBOARD_OVERVIEW_PATHS.manager;
    case "Admin":
      return DASHBOARD_OVERVIEW_PATHS.admin;
    default:
      return DASHBOARD_OVERVIEW_PATHS.customer;
  }
}
