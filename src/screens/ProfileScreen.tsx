import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { AccountProfile } from '../account/types';

export type ProfileNavigationRoute =
  | 'Back'
  | 'PersonalInformation'
  | 'Travellers'
  | 'NotificationPreferences'
  | 'Security'
  | 'SignOut'
  | 'Privacy'
  | 'Terms';

interface ProfileScreenProps {
  profile: AccountProfile;
  onNavigate: (route: ProfileNavigationRoute) => void;
  onResetDemo?: () => void;
  onTestNotification?: () => void;
}

// App version — sourced from a single constant; replace with Constants.expoConfig?.version
// when expo-constants is confirmed available and the overhead is justified.
const APP_VERSION = '1.0';

export function ProfileScreen({ profile, onNavigate, onResetDemo, onTestNotification }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();

  // Hidden dev utility: 7 taps on the version number within 2 s resets demo state
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [resetFlash, setResetFlash] = useState(false);

  function handleVersionTap() {
    if (!onResetDemo) return;
    tapCountRef.current += 1;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 7) {
      tapCountRef.current = 0;
      setResetFlash(true);
      setTimeout(() => setResetFlash(false), 600);
      onResetDemo();
    } else {
      tapTimerRef.current = setTimeout(() => { tapCountRef.current = 0; }, 2000);
    }
  }

  function handleSignOut() {
    onNavigate('SignOut');
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 24) + 8 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Back navigation ─────────────────────────────── */}
      <Pressable
        onPress={() => onNavigate('Back')}
        accessibilityLabel="Back"
        accessibilityRole="button"
        hitSlop={12}
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <View style={styles.headerDivider} />

      {/* ── Account identity ─────────────────────────────── */}
      <View style={styles.identity}>
        <Text style={styles.eyebrow}>ACCOUNT</Text>

        <View
          style={styles.avatar}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text style={styles.avatarText}>{profile.initials}</Text>
        </View>

        <Text style={styles.fullName}>{profile.fullName}</Text>
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Navigation rows ──────────────────────────────── */}
      <View style={styles.navList}>
        <NavRow
          label="Personal information"
          description="Name, contact details and preferences"
          onPress={() => onNavigate('PersonalInformation')}
          accessibilityLabel="Personal information: Name, contact details and preferences"
        />
        <View style={styles.rowDivider} />
        <NavRow
          label="Travellers"
          description="People included in your journeys"
          onPress={() => onNavigate('Travellers')}
          accessibilityLabel="Travellers: People included in your journeys"
        />
        <View style={styles.rowDivider} />
        <NavRow
          label="Notification preferences"
          description="Choose how you hear from Sofia and Meridian"
          onPress={() => onNavigate('NotificationPreferences')}
          accessibilityLabel="Notification preferences: Choose how you hear from Sofia and Meridian"
        />
        <View style={styles.rowDivider} />
        <NavRow
          label="Security"
          description="Password and account protection"
          onPress={() => onNavigate('Security')}
          accessibilityLabel="Security: Password and account protection"
        />
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Sign out ─────────────────────────────────────── */}
      <Pressable
        onPress={handleSignOut}
        accessibilityLabel="Sign out"
        accessibilityRole="button"
        hitSlop={8}
        style={({ pressed }) => [styles.signOutRow, pressed && styles.pressed]}
      >
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>

      {/* ── Legal / version ──────────────────────────────── */}
      <View style={styles.legalRow}>
        <Pressable
          onPress={() => onNavigate('Privacy')}
          accessibilityLabel="Privacy policy"
          accessibilityRole="link"
          hitSlop={8}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.legalLink}>Privacy</Text>
        </Pressable>

        <Text style={styles.legalSep}>·</Text>

        <Pressable
          onPress={() => onNavigate('Terms')}
          accessibilityLabel="Terms of use"
          accessibilityRole="link"
          hitSlop={8}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.legalLink}>Terms</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={handleVersionTap}
        onLongPress={__DEV__ ? onTestNotification : undefined}
        hitSlop={12}
      >
        <Text style={[styles.version, resetFlash && styles.versionFlash]}>
          Version {APP_VERSION}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

// ─── Nav row ─────────────────────────────────────────────────────────────────

interface NavRowProps {
  label: string;
  description: string;
  onPress: () => void;
  accessibilityLabel: string;
}

function NavRow({ label, description, onPress, accessibilityLabel }: NavRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      style={({ pressed }) => [styles.navRow, pressed && styles.pressed]}
    >
      <View style={styles.navRowText}>
        <Text style={styles.navRowLabel}>{label}</Text>
        <Text style={styles.navRowDesc}>{description}</Text>
      </View>
      <ChevronIcon />
    </Pressable>
  );
}

// ─── Icon ────────────────────────────────────────────────────────────────────

function ChevronIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18l6-6-6-6"
        stroke={colors.inkFaint}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  eyebrow: '#A89278',
  navRowDesc: '#7A6958',
  rowDivider: '#E8DDD0',
  signOut: '#7A6958',
  legal: '#A89278',
  version: '#B8AAA0',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  // Back
  backRow: {
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  backText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    letterSpacing: 0.01 * 12,
  },
  headerDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 28,
  },

  // Identity
  identity: {
    alignItems: 'center',
    marginBottom: 28,
    gap: 12,
  },
  eyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.eyebrow,
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 18,
    fontWeight: '500',
    color: colors.avatarText,
    letterSpacing: 0.04 * 18,
  },
  fullName: {
    fontFamily: fontFamilies.serif,
    fontSize: 20,
    color: colors.ink,
    lineHeight: 25,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 0,
  },

  // Nav list
  navList: {
    borderTopWidth: 0,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  navRowText: {
    flex: 1,
    gap: 3,
  },
  navRowLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 19,
  },
  navRowDesc: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.navRowDesc,
    lineHeight: 16,
  },
  rowDivider: {
    height: 1,
    backgroundColor: p.rowDivider,
  },

  // Sign out
  signOutRow: {
    paddingVertical: 18,
  },
  signOutText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 14,
    fontWeight: '300',
    color: p.signOut,
  },

  // Legal / version
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 32,
    marginBottom: 6,
  },
  legalLink: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.legal,
  },
  legalSep: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    color: p.legal,
  },
  version: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.version,
    letterSpacing: 0.02 * 10,
  },
  versionFlash: {
    color: colors.gold,
  },

  pressed: {
    opacity: 0.55,
  },
});
