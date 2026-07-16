// ─── MERIDIAN Mobile Sign In ──────────────────────────────────────────────────
//
// NOTE: Authentication is currently in demo mode (email-only, no password).
// The adapter in src/auth/adapter.ts defines the recognised demo account.
// To switch to production auth, replace DemoAuthAdapter in adapter.ts.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';

interface SignInScreenProps {
  onSignIn: (email: string) => Promise<{ success: boolean; error?: string }>;
  // When provided, a subtle "Explore the demo" action is shown.
  // It authenticates without requiring the user to know the demo email.
  // Remove this prop when real authentication is added.
  onExploreDemo?: () => Promise<void>;
}

export function SignInScreen({ onSignIn, onExploreDemo }: SignInScreenProps) {
  const insets = useSafeAreaInsets();

  const [email, setEmail]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [fieldError, setFieldError]   = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  function validate(): boolean {
    const trimmed = email.trim();
    if (!trimmed) {
      setFieldError('Please enter your email address.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFieldError('Please enter a valid email address.');
      return false;
    }
    return true;
  }

  async function handleSubmit() {
    if (loading) return;
    setFieldError(null);
    setGlobalError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await onSignIn(email.trim().toLowerCase());
      if (!result.success) {
        setGlobalError(result.error ?? "We couldn't find an invitation for this email.");
      }
      // On success, AuthProvider updates status → App.tsx re-renders authenticated shell.
    } finally {
      setLoading(false);
    }
  }

  async function handleExploreDemo() {
    if (loading || !onExploreDemo) return;
    setFieldError(null);
    setGlobalError(null);
    setLoading(true);
    try {
      await onExploreDemo();
    } finally {
      setLoading(false);
    }
  }

  function handleEmailChange(text: string) {
    setEmail(text);
    if (fieldError) setFieldError(null);
    if (globalError) setGlobalError(null);
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) + 16 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* ── Brand mark ──────────────────────────────────── */}
          <View style={styles.brandArea}>
            <Svg width={28} height={28} viewBox="0 0 20 20" style={styles.mark}>
              <Circle
                cx="10" cy="10" r="6.5"
                stroke={colors.gold} strokeWidth="1.5" fill="none"
              />
              <Line x1="10" y1="1" x2="10" y2="19" stroke={colors.gold} strokeWidth="1.2" />
              <Line x1="1" y1="10" x2="19" y2="10" stroke={colors.gold} strokeWidth="1.2" />
            </Svg>
            <Text style={styles.wordmark}>Meridian</Text>
          </View>

          {/* ── Rule ────────────────────────────────────────── */}
          <View style={styles.rule} />

          {/* ── Heading ─────────────────────────────────────── */}
          <View style={styles.headingArea}>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>
              Sign in to continue your journey.
            </Text>
          </View>

          {/* ── Form ────────────────────────────────────────── */}
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={[styles.input, fieldError ? styles.inputError : null]}
                value={email}
                onChangeText={handleEmailChange}
                placeholder="your@email.com"
                placeholderTextColor={p.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
                editable={!loading}
                accessibilityLabel="Email address"
                accessibilityHint="Enter the email associated with your journey"
              />
              {fieldError ? (
                <Text
                  style={styles.fieldError}
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                >
                  {fieldError}
                </Text>
              ) : null}
            </View>

            {globalError ? (
              <View
                style={styles.globalErrorBox}
                accessibilityRole="alert"
                accessibilityLiveRegion="assertive"
              >
                <Text style={styles.globalErrorText}>{globalError}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              accessibilityLabel={loading ? 'Signing in' : 'Continue'}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && !loading && styles.submitBtnPressed,
                loading && styles.submitBtnLoading,
              ]}
            >
              {loading ? (
                <ActivityIndicator color={p.btnText} size="small" />
              ) : (
                <Text style={styles.submitBtnText}>Continue</Text>
              )}
            </Pressable>
          </View>

          {/* ── Explore the demo ─────────────────────────────── */}
          {onExploreDemo ? (
            <View style={styles.demoArea}>
              <View style={styles.demoRule} />
              <Pressable
                onPress={handleExploreDemo}
                disabled={loading}
                accessibilityLabel="Explore the demo"
                accessibilityRole="button"
                accessibilityHint="Signs in as the demo traveller account"
                style={({ pressed }) => [
                  styles.demoBtn,
                  pressed && !loading && styles.demoBtnPressed,
                ]}
              >
                <Text style={[styles.demoBtnText, loading && styles.demoBtnTextDim]}>
                  Explore the demo
                </Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  inputBorder:    '#D8CCBA',
  inputBorderErr: '#B08060',
  inputBg:        '#F9F5EE',
  placeholder:    '#C0B09C',
  btnBg:          '#2A1E14',
  btnBgPressed:   '#3C2C1C',
  btnBgLoading:   '#4A3828',
  btnText:        '#F3EDE2',
  fieldLabel:     '#9A8878',
  errorText:      '#8B4A2A',
  errorBg:        '#F5EDE4',
  demoText:       '#A8895C',
  demoTextDim:    '#C8B898',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  kav: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
  },

  // Brand
  brandArea: {
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 20,
    gap: 12,
  },
  mark: { opacity: 0.9 },
  wordmark: {
    fontFamily: fontFamilies.serif,
    fontSize: 34,
    lineHeight: 34,
    color: colors.ink,
    letterSpacing: 0.5,
  },

  // Rule
  rule: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 28,
  },

  // Heading
  headingArea: { marginBottom: 28 },
  heading: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 22,
    lineHeight: 26,
    color: colors.inkDeep,
    marginBottom: 6,
  },
  subheading: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.inkMid,
    lineHeight: 19,
  },

  // Form
  form: { gap: 20 },
  field: { gap: 6 },
  fieldLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.fieldLabel,
  },
  input: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: p.inputBg,
    borderWidth: 1,
    borderColor: p.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 11,
    height: 44,
  },
  inputError: { borderColor: p.inputBorderErr },
  fieldError: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.errorText,
    marginTop: 2,
  },
  globalErrorBox: {
    backgroundColor: p.errorBg,
    borderLeftWidth: 2,
    borderLeftColor: p.inputBorderErr,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: -4,
  },
  globalErrorText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.errorText,
    lineHeight: 18,
  },

  // Submit
  submitBtn: {
    backgroundColor: p.btnBg,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitBtnPressed: { backgroundColor: p.btnBgPressed },
  submitBtnLoading: { backgroundColor: p.btnBgLoading },
  submitBtnText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.08 * 13,
    textTransform: 'uppercase',
    color: p.btnText,
  },

  // Explore the demo
  demoArea: {
    marginTop: 32,
    alignItems: 'center',
    gap: 20,
  },
  demoRule: {
    height: 1,
    backgroundColor: colors.divider,
    alignSelf: 'stretch',
  },
  demoBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  demoBtnPressed: { opacity: 0.6 },
  demoBtnText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.demoText,
    letterSpacing: 0.02 * 12,
  },
  demoBtnTextDim: { color: p.demoTextDim },
});
