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

const AuthContext = createContext<AuthContextValue | null>(null);

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to load your account details.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const sessionUser = session?.user ?? null;
  const userId = sessionUser?.id ?? null;

  const loadProfile = useCallback(async (): Promise<AuthProfile | null> => {
    const requestId = ++requestRef.current;

    try {
      const token = await getAuthToken();
      if (requestId !== requestRef.current) return null;

      setIsProfileLoading(true);
      setProfileError(null);

      if (!token) {
        throw new Error("Could not obtain an authentication token.");
      }

      const nextProfile = await getAuthProfile(token);
      if (requestId === requestRef.current) {
        setProfile(nextProfile);
      }
      return nextProfile;
    } catch (error) {
      if (requestId === requestRef.current) {
        setProfile(null);
        setProfileError(getErrorMessage(error));
      }
      return null;
    } finally {
      if (requestId === requestRef.current) {
        setIsProfileLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      requestRef.current += 1;
      return;
    }

    const timer = window.setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [userId, loadProfile]);

  const signOut = useCallback(async () => {
    const { error } = await authClient.signOut();
    requestRef.current += 1;
    setProfile(null);
    setProfileError(null);
    setIsProfileLoading(false);

    if (error) {
      throw new Error(error.message ?? "Unable to log out.");
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user: SessionUser | null = sessionUser
      ? {
          id: sessionUser.id,
          name: sessionUser.name,
          email: sessionUser.email,
          image: sessionUser.image ?? null,
        }
      : null;

    return {
      user,
      // Derived from the active session so stale profile data is never
      // exposed after sign-out or session expiry.
      profile: user ? profile : null,
      role: user ? (profile?.role ?? null) : null,
      isPending,
      isProfileLoading: user ? isProfileLoading : false,
      profileError: user ? profileError : null,
      getAccessToken: getAuthToken,
      refreshProfile: loadProfile,
      signOut,
    };
  }, [sessionUser, profile, isPending, isProfileLoading, profileError, loadProfile, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
