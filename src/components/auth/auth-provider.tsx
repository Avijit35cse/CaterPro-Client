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
import {
  EMPTY_PROFILE_STATE,
  applySessionIdentityChange,
  getProfileErrorForSession,
  getProfileForSession,
  isProfileLoadingForSession,
  loadAuthProfile,
  shouldLoadProfileForSession,
  type AuthProfileState,
} from "@/lib/auth-profile-state";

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

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [profileState, setProfileState] = useState<AuthProfileState>(EMPTY_PROFILE_STATE);
  const profileStateRef = useRef<AuthProfileState>(EMPTY_PROFILE_STATE);
  const requestRef = useRef(0);

  const sessionUser = session?.user ?? null;
  const userId = sessionUser?.id ?? null;
  const activeAuthUserIdRef = useRef<string | null>(userId);

  const applyProfileState = useCallback((next: AuthProfileState) => {
    profileStateRef.current = next;
    setProfileState(next);
  }, []);

  const loadProfile = useCallback(async (): Promise<AuthProfile | null> => {
    return await loadAuthProfile({
      getToken: getAuthToken,
      getProfile: getAuthProfile,
      getActiveAuthUserId: () => activeAuthUserIdRef.current,
      nextRequestId: () => {
        requestRef.current += 1;
        return requestRef.current;
      },
      isRequestCurrent: (requestId) => requestId === requestRef.current,
      onState: applyProfileState,
    });
  }, [applyProfileState]);

  useEffect(() => {
    const previousAuthUserId = activeAuthUserIdRef.current;
    activeAuthUserIdRef.current = userId;

    if (previousAuthUserId === userId) {
      return;
    }

    const transition = applySessionIdentityChange(
      profileStateRef.current,
      previousAuthUserId,
      userId,
    );

    if (transition.invalidatePending) {
      requestRef.current += 1;
    }

    if (transition.state !== profileStateRef.current) {
      applyProfileState(transition.state);
    }
  }, [userId, applyProfileState]);

  useEffect(() => {
    if (!userId || activeAuthUserIdRef.current !== userId) return;
    if (!shouldLoadProfileForSession(profileStateRef.current, userId)) return;

    const timer = window.setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [userId, profileState, loadProfile]);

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
    // Profile data is exposed only when it was loaded for the active Better
    // Auth session identity. The application profile's own id belongs to a
    // separate namespace and is never compared with the session user id.
    const profileForUser = getProfileForSession(profileState, userId);

    return {
      user,
      profile: profileForUser,
      role: profileForUser?.role ?? null,
      isPending,
      isProfileLoading: isProfileLoadingForSession(profileState, userId),
      profileError: getProfileErrorForSession(profileState, userId),
      getAccessToken: getAuthToken,
      refreshProfile: loadProfile,
      signOut,
    };
  }, [sessionUser, userId, profileState, isPending, loadProfile, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
