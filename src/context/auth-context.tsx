import type { User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  getCurrentLocalUser,
  localSignIn,
  localSignOut,
  localSignUp,
  type LocalUser,
} from '@/lib/local-auth';
import { supabase } from '@/lib/supabase';

/** `error` is red; `message` is a friendly note such as "check your email". */
export type AuthResult = {
  error: string | null;
  message?: string | null;
};

/** One simple user shape, no matter which backend is active. */
export type AppUser = {
  id: string;
  email: string;
  fullName: string;
};

export type AuthMode = 'supabase' | 'local';

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
  mode: AuthMode;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, fullName: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const AUTH_MODE: AuthMode = supabase ? 'supabase' : 'local';

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

function fromSupabaseUser(user: User | null): AppUser | null {
  if (!user) return null;

  const metadataName = user.user_metadata?.full_name as string | undefined;
  return {
    id: user.id,
    email: user.email ?? '',
    fullName: metadataName?.trim() || user.email?.split('@')[0] || 'Friend',
  };
}

function fromLocalUser(user: LocalUser | null): AppUser | null {
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
  };
}

/**
 * Holds the signed-in user for the whole app. With Supabase keys present it
 * uses Supabase Auth; otherwise it uses the local SQLite accounts so the app
 * works fully offline. Screens only ever see the one `useAuth()` interface.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | null = null;
    const client = supabase;

    if (client) {
      void (async () => {
        try {
          const { data } = await client.auth.getSession();
          if (active) setUser(fromSupabaseUser(data.session?.user ?? null));
        } catch (caught) {
          if (active) setError(messageFromError(caught));
        } finally {
          if (active) setLoading(false);
        }
      })();

      // Keeps `user` in sync after login, logout and token refresh.
      const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (active) setUser(fromSupabaseUser(nextSession?.user ?? null));
      });
      subscription = listener.subscription;
    } else {
      void (async () => {
        try {
          const localUser = await getCurrentLocalUser();
          if (active) setUser(fromLocalUser(localUser));
        } catch (caught) {
          if (active) setError(messageFromError(caught));
        } finally {
          if (active) setLoading(false);
        }
      })();
    }

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  /** Re-reads the local session after a successful local sign-in/sign-up. */
  async function refreshLocalUser(): Promise<void> {
    try {
      setUser(fromLocalUser(await getCurrentLocalUser()));
    } catch (caught) {
      setError(messageFromError(caught));
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      mode: AUTH_MODE,

      async signIn(email, password) {
        if (supabase) {
          const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
          return { error: authError ? messageFromError(authError) : null };
        }

        const result = await localSignIn(email, password);
        if (!result.error) await refreshLocalUser();
        return result;
      },

      async signUp(email, password, fullName) {
        if (supabase) {
          const { data, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } },
          });

          if (authError) return { error: messageFromError(authError) };

          // When email confirmation is enabled, Supabase creates the user but
          // returns no session until they click the link in their inbox.
          if (!data.session) {
            return {
              error: null,
              message: 'Account created. Check your email to confirm, then log in.',
            };
          }

          return { error: null };
        }

        const result = await localSignUp(fullName, email, password);
        if (!result.error) await refreshLocalUser();
        return result;
      },

      async signOut() {
        if (supabase) {
          const { error: authError } = await supabase.auth.signOut();
          return { error: authError ? messageFromError(authError) : null };
        }

        const result = await localSignOut();
        if (!result.error) setUser(null);
        return result;
      },

      async sendPasswordReset(email) {
        if (supabase) {
          const { error: authError } = await supabase.auth.resetPasswordForEmail(email);
          if (authError) return { error: messageFromError(authError) };
          return { error: null, message: 'Reset link sent. Check your email.' };
        }

        return {
          error:
            'Password reset emails are not available for local accounts. Log out and create a new local account if needed.',
        };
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
