import type { AuthProfile } from "./auth-client";

/**
 * Client-side profile loading state.
 *
 * Better Auth session user ids (authUsers) and CaterPro application profile
 * ids (users._id) belong to different namespaces. `authUserId` therefore
 * stores the Better Auth session identity that owns the loaded profile; the
 * application profile's own `id` is never compared with a session user id.
 */
export type AuthProfileState = {
  readonly authUserId: string | null;
  readonly profile: AuthProfile | null;
  readonly loading: boolean;
  readonly error: string | null;
};

export const EMPTY_PROFILE_STATE: AuthProfileState = Object.freeze({
  authUserId: null,
  profile: null,
  loading: false,
  error: null,
});

export const PROFILE_SESSION_MISMATCH_MESSAGE =
  "Your account profile does not match the active session.";

/**
 * Reads the JWT `sub` claim purely as a local session-correlation hint.
 *
 * This value is never used for authorization or role selection: the role
 * still comes exclusively from the Server-verified `/api/v1/me` response.
 * It lets a profile fetched while `useSession()` is still pending be bound to
 * the Better Auth identity that actually issued the token.
 */
export function readJwtSubject(token: string | null | undefined): string | null {
  if (typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const payload: unknown = JSON.parse(atob(padded));

    if (typeof payload !== "object" || payload === null) return null;

    const subject = (payload as { readonly sub?: unknown }).sub;
    if (typeof subject !== "string") return null;

    const trimmed = subject.trim();
    return trimmed.length > 0 ? trimmed : null;
  } catch {
    return null;
  }
}

export function createLoadingProfileState(
  authUserId: string | null,
): AuthProfileState {
  return { authUserId, profile: null, loading: true, error: null };
}

export function createLoadedProfileState(
  authUserId: string,
  profile: AuthProfile,
): AuthProfileState {
  return { authUserId, profile, loading: false, error: null };
}

export function createFailedProfileState(
  authUserId: string | null,
  error: string,
): AuthProfileState {
  return { authUserId, profile: null, loading: false, error };
}

export type ProfileOwnerResolution =
  | { readonly accepted: true; readonly authUserId: string; readonly error: null }
  | { readonly accepted: false; readonly authUserId: string; readonly error: string };

/**
 * Associates a profile response with the session identity that authorized it.
 * The Better Auth subject from the JWT must match the active Better Auth
 * session user once that user is known; the application profile id is never
 * involved in this comparison.
 */
export function resolveProfileOwner(
  tokenAuthUserId: string,
  activeAuthUserId: string | null,
): ProfileOwnerResolution {
  if (activeAuthUserId === null || activeAuthUserId === tokenAuthUserId) {
    return { accepted: true, authUserId: tokenAuthUserId, error: null };
  }

  return {
    accepted: false,
    authUserId: activeAuthUserId,
    error: PROFILE_SESSION_MISMATCH_MESSAGE,
  };
}

export interface LoadProfileDependencies {
  readonly getToken: () => Promise<string | null>;
  readonly getProfile: (token: string) => Promise<AuthProfile>;
  readonly getActiveAuthUserId: () => string | null;
  readonly nextRequestId: () => number;
  readonly isRequestCurrent: (requestId: number) => boolean;
  readonly onState: (state: AuthProfileState) => void;
}

function profileErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to load your account details.";
}

/**
 * Runs one authenticated profile load with stale-request, session-identity
 * and error handling. The Better Auth session identity is taken from the
 * access token subject; the application profile id is intentionally never
 * compared with the session user id.
 */
export async function loadAuthProfile(
  deps: LoadProfileDependencies,
): Promise<AuthProfile | null> {
  const requestId = deps.nextRequestId();
  let tokenAuthUserId: string | null = null;

  deps.onState(createLoadingProfileState(deps.getActiveAuthUserId()));

  try {
    const token = await deps.getToken();
    if (!deps.isRequestCurrent(requestId)) return null;

    if (!token) {
      throw new Error("Could not obtain an authentication token.");
    }

    tokenAuthUserId = readJwtSubject(token);
    if (!tokenAuthUserId) {
      throw new Error("Your session identity could not be confirmed.");
    }

    const beforeProfile = resolveProfileOwner(
      tokenAuthUserId,
      deps.getActiveAuthUserId(),
    );
    if (!beforeProfile.accepted) {
      deps.onState(
        createFailedProfileState(beforeProfile.authUserId, beforeProfile.error),
      );
      return null;
    }

    const nextProfile = await deps.getProfile(token);
    if (!deps.isRequestCurrent(requestId)) return null;

    const owner = resolveProfileOwner(
      tokenAuthUserId,
      deps.getActiveAuthUserId(),
    );
    if (!owner.accepted) {
      deps.onState(createFailedProfileState(owner.authUserId, owner.error));
      return null;
    }

    deps.onState(createLoadedProfileState(owner.authUserId, nextProfile));
    return nextProfile;
  } catch (error) {
    if (deps.isRequestCurrent(requestId)) {
      const activeAuthUserId = deps.getActiveAuthUserId();
      const sessionChanged =
        activeAuthUserId !== null &&
        tokenAuthUserId !== null &&
        activeAuthUserId !== tokenAuthUserId;

      deps.onState(
        createFailedProfileState(
          activeAuthUserId ?? tokenAuthUserId,
          sessionChanged
            ? PROFILE_SESSION_MISMATCH_MESSAGE
            : profileErrorMessage(error),
        ),
      );
    }
    return null;
  }
}

export interface SessionIdentityTransition {
  readonly state: AuthProfileState;
  readonly invalidatePending: boolean;
}

/**
 * Handles Better Auth session identity changes for profile state.
 *
 * - Logout/session loss (next = null) clears state and invalidates in-flight
 *   work.
 * - A direct switch between two authenticated identities clears state that
 *   belongs to the previous identity and invalidates in-flight work.
 * - First appearance of a session user after login (previous = null) keeps an
 *   unbound in-flight load, or a profile already bound to that same subject,
 *   so successful logins are not rejected because useSession() arrived late.
 */
export function applySessionIdentityChange(
  state: AuthProfileState,
  previousAuthUserId: string | null,
  nextAuthUserId: string | null,
): SessionIdentityTransition {
  if (previousAuthUserId === nextAuthUserId) {
    return { state, invalidatePending: false };
  }

  if (nextAuthUserId === null) {
    return { state: EMPTY_PROFILE_STATE, invalidatePending: true };
  }

  if (previousAuthUserId === null) {
    if (state.authUserId !== null && state.authUserId !== nextAuthUserId) {
      return { state: EMPTY_PROFILE_STATE, invalidatePending: true };
    }
    return { state, invalidatePending: false };
  }

  if (state.authUserId === nextAuthUserId) {
    return { state, invalidatePending: true };
  }

  return { state: EMPTY_PROFILE_STATE, invalidatePending: true };
}

export function shouldLoadProfileForSession(
  state: AuthProfileState,
  sessionUserId: string | null,
): boolean {
  if (sessionUserId === null) return false;
  if (state.loading) return false;
  if (state.authUserId === sessionUserId) {
    return state.profile === null && state.error === null;
  }
  return true;
}

export function getProfileForSession(
  state: AuthProfileState,
  sessionUserId: string | null,
): AuthProfile | null {
  if (sessionUserId === null || state.authUserId !== sessionUserId) return null;
  return state.profile;
}

export function getProfileErrorForSession(
  state: AuthProfileState,
  sessionUserId: string | null,
): string | null {
  if (sessionUserId === null || state.authUserId !== sessionUserId) return null;
  return state.error;
}

export function isProfileLoadingForSession(
  state: AuthProfileState,
  sessionUserId: string | null,
): boolean {
  if (sessionUserId === null) return false;
  if (state.authUserId !== sessionUserId) return true;
  return state.loading;
}
