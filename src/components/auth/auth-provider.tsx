"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  authClient,
  getAuthProfile,
  getAuthToken,
  type AuthProfile,
  type AuthRole,
} from "@/lib/auth-client";

type AuthContextValue = {
  readonly user: SessionUser | null;
  readonly profile: AuthProfile | null;
  readonly role: AuthRole | null;
  readonly isPending: boolean;
  readonly isProfileLoading: boolean;
  readonly profileError: string | null;
  readonly getAccessToken: () => Promise<string | null>;
  readonly refreshProfile: () => Promise<AuthProfile | null>;
  readonly signOut: () => Promise<void>;
};

type SessionUser = {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly image?: string | null;
};

type ProfileState = {
  readonly authUserId: string | null;
  readonly profile: AuthProfile | null;
  readonly loading: boolean;
  readonly error: string | null;
};

const EMPTY_PROFILE_STATE: ProfileState = {
  authUserId: null,
  profile: null,
  loading: false,
  error: null,
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to load your account details.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [profileState, setProfileState] = useState<ProfileState>(EMPTY_PROFILE_STATE);
  const profileStateRef = useRef<ProfileState>(EMPTY_PROFILE_STATE);
  const requestRef = useRef(0);

  const sessionUser = session?.user ?? null;
  const userId = sessionUser?.id ?? null;
  const activeAuthUserIdRef = useRef<string | null>(userId);

  const applyProfileState = useCallback((next: ProfileState) => {
    profileStateRef.current = next;
    setProfileState(next);
  }, []);

  const loadProfile = useCallback(async (): Promise<AuthProfile | null> => {
    const requestId = ++requestRef.current;

    applyProfileState({
      authUserId: activeAuthUserIdRef.current,
      profile: null,
      loading: true,
      error: null,
    });

    try {
      const token = await getAuthToken();
      if (requestId !== requestRef.current) return null;

      if (!token) {
        throw new Error("Could not obtain an authentication token.");
      }

      const nextProfile = await getAuthProfile(token);
      if (requestId === requestRef.current) {
        const activeUserId = activeAuthUserIdRef.current;
        if (activeUserId && nextProfile.id !== activeUserId) {
          applyProfileState({
            authUserId: activeUserId,
            profile: null,
            loading: false,
            error: "Your account profile does not match the active session.",
          });
          return null;
        }

        applyProfileState({
          authUserId: nextProfile.id,
          profile: nextProfile,
          loading: false,
          error: null,
        });
      }
      return nextProfile;
    } catch (error) {
      if (requestId === requestRef.current) {
        applyProfileState({
          authUserId: activeAuthUserIdRef.current,
          profile: null,
          loading: false,
          error: getErrorMessage(error),
        });
      }
      return null;
    }
  }, [applyProfileState]);

  useEffect(() => {
    activeAuthUserIdRef.current = userId;

    if (userId) return;

    const current = profileStateRef.current;
    const shouldClear =
      current.authUserId !== null || current.profile !== null || current.loading;
    if (!shouldClear) return;

    requestRef.current += 1;
    applyProfileState(EMPTY_PROFILE_STATE);
  }, [userId, applyProfileState]);

  const profileStateAuthUserId = profileState.authUserId;
  const profileStateProfileId = profileState.profile?.id ?? null;
  const profileStateLoading = profileState.loading;

  useEffect(() => {
    if (!userId || activeAuthUserIdRef.current !== userId) return;

    const current = profileStateRef.current;
    const hasMatchingProfile =
      current.authUserId === userId && current.profile?.id === userId;
    const hasErrorForUser = current.authUserId === userId && current.error !== null;

    if (hasMatchingProfile || hasErrorForUser || current.loading) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    userId,
    profileStateAuthUserId,
    profileStateProfileId,
    profileStateLoading,
    applyProfileState,
    loadProfile,
  ]);

  const signOut = useCallback(async () => {
    const { error } = await authClient.signOut();

    if (error) {
      throw new Error(error.message ?? "Unable to log out.");
    }

    requestRef.current += 1;
    activeAuthUserIdRef.current = null;
    applyProfileState(EMPTY_PROFILE_STATE);
  }, [applyProfileState]);

  const value = useMemo<AuthContextValue>(() => {
    const user: SessionUser | null = sessionUser
      ? {
          id: sessionUser.id,
          name: sessionUser.name,
          email: sessionUser.email,
          image: sessionUser.image ?? null,
        }
      : null;
    const profileStateForUser =
      user && profileState.authUserId === sessionUser?.id ? profileState : null;
    const profileForUser =
      user &&
      profileState.authUserId === user.id &&
      profileState.profile?.id === user.id
        ? profileState.profile
        : null;
    const profileMatchesSession = profileForUser !== null;

    return {
      user,
      // Profile data is only exposed for the active Better Auth session user,
      // preventing stale role state across logout or account changes.
      profile: profileForUser,
      role: profileForUser?.role ?? null,
      isPending,
      isProfileLoading: user
        ? profileStateForUser
          ? profileStateForUser.loading ||
            (profileStateForUser.profile !== null && !profileMatchesSession)
          : true
        : false,
      profileError: user && profileStateForUser ? profileStateForUser.error : null,
      getAccessToken: getAuthToken,
      refreshProfile: loadProfile,
      signOut,
    };
  }, [sessionUser, profileState, isPending, loadProfile, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
