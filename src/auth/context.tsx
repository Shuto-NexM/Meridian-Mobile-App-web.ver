import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AuthSession, AuthStatus, AuthUser, SignInResult } from './types';
import { authAdapter } from './adapter';
import { clearSession, loadSession, saveSession } from './storage';

// ─── Context value ────────────────────────────────────────────────────────────

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  signIn: (email: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [session, setSession] = useState<AuthSession | null>(null);
  const sessionRef = useRef<AuthSession | null>(null);

  // Keep ref in sync for use in callbacks without stale closure risk.
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  // Restore persisted session on mount.
  useEffect(() => {
    let cancelled = false;
    loadSession().then((stored) => {
      if (cancelled) return;
      if (stored) {
        setSession(stored);
        setStatus('authenticated');
      } else {
        setStatus('unauthenticated');
      }
    });
    return () => { cancelled = true; };
  }, []);

  const signIn = useCallback(async (email: string): Promise<SignInResult> => {
    const result = await authAdapter.signIn(email);
    if (result.success && result.session) {
      setSession(result.session);
      setStatus('authenticated');
      await saveSession(result.session);
    }
    return { success: result.success, error: result.error };
  }, []);

  const signOut = useCallback(async () => {
    const current = sessionRef.current;
    setSession(null);
    setStatus('unauthenticated');
    await clearSession();
    if (current) {
      // Best-effort — errors are not surfaced to the user.
      authAdapter.signOut(current).catch(() => {});
    }
  }, []);

  const value: AuthContextValue = {
    status,
    user: session?.user ?? null,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
