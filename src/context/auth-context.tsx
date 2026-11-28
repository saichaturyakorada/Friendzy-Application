import type { Session, User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const NOT_CONFIGURED =
  'Supabase is not configured. Copy .env.example to .env.local, add the URL and anon key, then restart Expo.';

/** `error` is red; `message` is a friendly note such as "check your email". */
export type AuthResult = {
  error: string | null;
  message?: string | null;
};

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, fullName: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

/**
 * Holds the signed-in user for the whole app and offers the four auth actions.
 * When Supabase is not configured, every action returns a clear error instead
 * of crashing — so the unconnected UI stays usable during setup.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;

    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    void (async () => {
      try {
        const { data } = await client.auth.getSession();
        if (active) setSession(data.session);
      } catch (caught) {
        if (active) setError(messageFromError(caught));
      } finally {
        if (active) setLoading(false);
      }
    })();

    // Keeps `user` in sync after login, logout and token refresh.
    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      loading,
      error,
      isConfigured: isSupabaseConfigured,

      async signIn(email, password) {
        if (!supabase) return { error: NOT_CONFIGURED };

        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        return { error: authError ? messageFromError(authError) : null };
      },

      async signUp(email, password, fullName) {
        if (!supabase) return { error: NOT_CONFIGURED };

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
      },

      async signOut() {
        if (!supabase) return { error: NOT_CONFIGURED };

        const { error: authError } = await supabase.auth.signOut();
        return { error: authError ? messageFromError(authError) : null };
      },

      async sendPasswordReset(email) {
        if (!supabase) return { error: NOT_CONFIGURED };

        const { error: authError } = await supabase.auth.resetPasswordForEmail(email);
        if (authError) return { error: messageFromError(authError) };

        return { error: null, message: 'Reset link sent. Check your email.' };
      },
    }),
    [session, loading, error],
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
