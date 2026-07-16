// ─── MERIDIAN Mobile Auth Types ───────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  initials: string;
}

export interface AuthSession {
  // Opaque token — in demo mode this is a synthetic string.
  // In production this will be a JWT or OAuth access token.
  token: string;
  user: AuthUser;
  // Unix epoch ms; null means no expiry is tracked (demo mode).
  expiresAt: number | null;
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface SignInResult {
  success: boolean;
  // Human-readable, safe to display — never raw backend errors.
  error?: string;
}
