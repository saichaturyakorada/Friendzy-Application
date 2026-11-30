import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  getCurrentLocalUser,
  localSignIn,
  localSignOut,
  localSignUp,
  updateLocalUserName,
  type LocalUser,
} from '@/lib/local-auth';

/** `error` is red; `message` is an optional friendly note. */
export type AuthResult = {
  error: string | null;
  message?: string | null;
};

/** The signed-in user, with no password details attached. */
export type AppUser = {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
};

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, fullName: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  updateProfile: (fullName: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

function toAppUser(user: LocalUser | null): AppUser | null {
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    createdAt: user.createdAt,
  };
}

/**
 * Holds the signed-in user for the whole app. Accounts and sessions live in
 * this device's SQLite database; no account details are sent anywhere.
 * Screens only ever use `useAuth()`, so they do not need to know the storage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const localUser = await getCurrentLocalUser();
        if (active) setUser(toAppUser(localUser));
      } catch (caught) {
        if (active) setError(messageFromError(caught));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  /** Re-reads the saved account after a change so every screen updates. */
  async function refreshUser(): Promise<void> {
    try {
      setUser(toAppUser(await getCurrentLocalUser()));
    } catch (caught) {
      setError(messageFromError(caught));
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,

      async signIn(email, password) {
        const result = await localSignIn(email, password);
        if (!result.error) await refreshUser();
        return result;
      },

      async signUp(email, password, fullName) {
        const result = await localSignUp(fullName, email, password);
        if (!result.error) await refreshUser();
        return result;
      },

      async signOut() {
        const result = await localSignOut();
        if (!result.error) setUser(null);
        return result;
      },

      async updateProfile(fullName) {
        if (!user) return { error: 'You need to be signed in to edit your profile.' };

        const result = await updateLocalUserName(user.id, fullName);
        if (!result.error) await refreshUser();
        return result;
      },
    }),
    [user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Read the auth state from any screen with `const auth = useAuth();`. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }

  return context;
}
