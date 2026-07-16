// ─── MERIDIAN Mobile Auth Adapter ─────────────────────────────────────────────
//
// ARCHITECTURE NOTE
// ─────────────────
// No real authentication backend exists in the MERIDIAN ecosystem at this time.
// This adapter interface establishes the production-ready contract so that a
// real provider can be dropped in without touching the rest of the app.
//
// The DemoAuthAdapter is the ONLY implementation today.
// It recognises one account: the centralised demo account in account/demoData.ts.
//
// Demo access:
//   Email:  emily@meridian.com   (see src/account/demoData.ts)
//   No password — local email-only authentication
// ─────────────────────────────────────────────────────────────────────────────

import { EMILY_PROFILE } from '../account/demoData';
import { AuthSession, AuthUser, SignInResult } from './types';

export const AUTH_MODE: 'demo' | 'production' = 'demo';

// ─── Adapter interface ────────────────────────────────────────────────────────
// This interface is the boundary a real auth provider must satisfy.
// Swap DemoAuthAdapter for a RealAuthAdapter without touching screens or context.

export interface AuthAdapter {
  signIn(email: string): Promise<SignInResult & { session?: AuthSession }>;
  signOut(session: AuthSession): Promise<void>;
}

// ─── Demo adapter ─────────────────────────────────────────────────────────────

const DEMO_USER: AuthUser = {
  id:          EMILY_PROFILE.id,
  email:       EMILY_PROFILE.email,
  displayName: EMILY_PROFILE.fullName,
  initials:    EMILY_PROFILE.initials,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const DemoAuthAdapter: AuthAdapter = {
  async signIn(email) {
    await delay(900);

    if (email.trim().toLowerCase() === EMILY_PROFILE.email) {
      const session: AuthSession = {
        token:     `demo-${Date.now()}`,
        user:      DEMO_USER,
        expiresAt: null,
      };
      return { success: true, session };
    }

    return {
      success: false,
      error:   "We couldn't find an invitation for this email.",
    };
  },

  async signOut(_session) {
    await delay(300);
    // No remote invalidation in demo mode.
  },
};

// ─── Active adapter ───────────────────────────────────────────────────────────
// Replace DemoAuthAdapter here when a real backend is provisioned.

export const authAdapter: AuthAdapter = DemoAuthAdapter;
