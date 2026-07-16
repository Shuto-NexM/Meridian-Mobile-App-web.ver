import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies, spacing } from '../tokens';
import {
  NotificationPreference,
  NotificationPreferences,
  NotificationPreferenceId,
  PreferenceChannelUpdate,
} from '../notifications/preferenceTypes';
import { PREFERENCE_ORDER } from '../notifications/preferenceData';
import { OsPermissionStatus } from '../notifications/notificationService';

export type NotificationPreferencesNavigationRoute = 'Back';

interface NotificationPreferencesScreenProps {
  preferences: NotificationPreferences;
  onUpdate: (update: PreferenceChannelUpdate) => void;
  onNavigate: (route: NotificationPreferencesNavigationRoute) => void;
  osPermissionStatus: OsPermissionStatus;
  onRequestPushPermission: () => Promise<OsPermissionStatus>;
}

// Fixed column widths for the three toggle channels
const COL_W = 50;

export function NotificationPreferencesScreen({
  preferences,
  onUpdate,
  onNavigate,
  osPermissionStatus,
  onRequestPushPermission,
}: NotificationPreferencesScreenProps) {
  const insets = useSafeAreaInsets();
  const [showDeniedNotice, setShowDeniedNotice] = useState(false);

  // Show the notice immediately if permission is already denied and any push pref is enabled
  useEffect(() => {
    if (osPermissionStatus === 'denied') {
      const anyPushEnabled = PREFERENCE_ORDER.some((id) => preferences[id].push);
      setShowDeniedNotice(anyPushEnabled);
    } else {
      setShowDeniedNotice(false);
    }
  }, [osPermissionStatus, preferences]);

  function handleUpdate(update: PreferenceChannelUpdate) {
    if (update.channel === 'push' && update.value) {
      // Turning push ON — check / request permission first
      if (osPermissionStatus === 'granted') {
        onUpdate(update);
      } else if (osPermissionStatus === 'undetermined') {
        // Request OS permission; update preference regardless (preserves user intent)
        onUpdate(update);
        onRequestPushPermission().then((status) => {
          if (status === 'denied' || status === 'unavailable') {
            setShowDeniedNotice(true);
          } else {
            setShowDeniedNotice(false);
          }
        });
      } else {
        // Denied or unavailable — update preference (preserve intent), show notice
        onUpdate(update);
        setShowDeniedNotice(true);
      }
    } else {
      onUpdate(update);
      // Clear denied notice when all push toggles are off
      if (update.channel === 'push' && !update.value) {
        const willAnyBeEnabled = PREFERENCE_ORDER.some((id) =>
          id === update.id ? false : preferences[id].push,
        );
        if (!willAnyBeEnabled) setShowDeniedNotice(false);
      }
    }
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
        accessibilityLabel="Back to Account"
        accessibilityRole="button"
        hitSlop={12}
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>‹ Account</Text>
      </Pressable>

      <View style={styles.headerDivider} />

      {/* ── Screen header ────────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.eyebrow}>NOTIFICATIONS</Text>
        <Text style={styles.title}>Notification preferences</Text>
        <Text style={styles.supporting}>
          Choose how you hear from Sofia and Meridian.
        </Text>
      </View>

      {/* ── Permission denied notice ─────────────────────── */}
      {showDeniedNotice && (
        <View style={styles.permissionNotice}>
          <Text style={styles.permissionNoticeText}>
            Push notifications are disabled in device settings. Open Settings to enable them.
          </Text>
        </View>
      )}

      {/* ── Channel headings ─────────────────────────────── */}
      <View style={styles.channelHeadingsRow}>
        <View style={styles.rowDescriptionArea} />
        <View style={styles.channelHeadings}>
          <Text style={[styles.channelHeading, { width: COL_W }]}>PUSH</Text>
          <Text style={[styles.channelHeading, { width: COL_W }]}>EMAIL</Text>
          <Text style={[styles.channelHeading, { width: COL_W }]}>IN-APP</Text>
        </View>
      </View>

      <View style={styles.tableDivider} />

      {/* ── Preference rows ──────────────────────────────── */}
      {PREFERENCE_ORDER.map((id, index) => {
        const pref = preferences[id];
        return (
          <React.Fragment key={id}>
            <PreferenceRow
              preference={pref}
              onUpdate={handleUpdate}
            />
            {index < PREFERENCE_ORDER.length - 1 && (
              <View style={styles.rowDivider} />
            )}
          </React.Fragment>
        );
      })}

      <View style={styles.tableDivider} />
    </ScrollView>
  );
}

// ─── Preference row ──────────────────────────────────────────────────────────

interface PreferenceRowProps {
  preference: NotificationPreference;
  onUpdate: (update: PreferenceChannelUpdate) => void;
}

function PreferenceRow({ preference, onUpdate }: PreferenceRowProps) {
  const { id, title, description, push, email, inApp } = preference;

  return (
    <View style={styles.prefRow}>
      <View style={styles.rowDescriptionArea}>
        <Text style={styles.prefTitle}>{title}</Text>
        <Text style={styles.prefDesc}>{description}</Text>
      </View>
      <View style={styles.togglesArea}>
        <View style={{ width: COL_W, alignItems: 'center' }}>
          <MeridianToggle
            value={push}
            onChange={(v) => onUpdate({ id, channel: 'push', value: v })}
            accessibilityLabel={`Push notifications for ${title.toLowerCase()}`}
          />
        </View>
        <View style={{ width: COL_W, alignItems: 'center' }}>
          <MeridianToggle
            value={email}
            onChange={(v) => onUpdate({ id, channel: 'email', value: v })}
            accessibilityLabel={`Email notifications for ${title.toLowerCase()}`}
          />
        </View>
        <View style={{ width: COL_W, alignItems: 'center' }}>
          <MeridianToggle
            value={inApp}
            onChange={(v) => onUpdate({ id, channel: 'inApp', value: v })}
            accessibilityLabel={`In-app notifications for ${title.toLowerCase()}`}
          />
        </View>
      </View>
    </View>
  );
}

// ─── Toggle ──────────────────────────────────────────────────────────────────

const TRACK_W = 34;
const TRACK_H = 20;
const THUMB = 14;
const THUMB_MARGIN = 3;
const TRAVEL = TRACK_W - THUMB - THUMB_MARGIN * 2;

interface MeridianToggleProps {
  value: boolean;
  onChange: (next: boolean) => void;
  accessibilityLabel: string;
}

function MeridianToggle({ value, onChange, accessibilityLabel }: MeridianToggleProps) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      useNativeDriver: false,
      tension: 120,
      friction: 9,
    }).start();
  }, [value]);

  const trackColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [p.trackOff, p.trackOn],
  });

  const thumbX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [THUMB_MARGIN, THUMB_MARGIN + TRAVEL],
  });

  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      hitSlop={8}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Animated.View
        style={[
          styles.track,
          { backgroundColor: trackColor },
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            { transform: [{ translateX: thumbX }] },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  eyebrow: '#A89278',
  supporting: '#7A6958',
  channelHeading: '#A89278',
  prefDesc: '#7A6958',
  trackOn: colors.gold,
  trackOff: '#C9BDB0',
  thumb: '#FFFFFF',
  permissionNotice: '#8A6A48',
  permissionNoticeBg: '#EDE3D6',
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
    marginBottom: 24,
  },

  // Header
  header: {
    marginBottom: 16,
    gap: 8,
  },
  eyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.eyebrow,
  },
  title: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
  },
  supporting: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    lineHeight: 19,
    color: p.supporting,
  },

  // Permission denied notice
  permissionNotice: {
    backgroundColor: p.permissionNoticeBg,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  permissionNoticeText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.permissionNotice,
    lineHeight: 16,
  },

  // Channel headings row
  channelHeadingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rowDescriptionArea: {
    flex: 1,
  },
  channelHeadings: {
    flexDirection: 'row',
  },
  channelHeading: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.12 * 8,
    textTransform: 'uppercase',
    color: p.channelHeading,
    textAlign: 'center',
  },

  tableDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  // Preference row
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 4,
  },
  togglesArea: {
    flexDirection: 'row',
  },
  prefTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 18,
    marginBottom: 3,
  },
  prefDesc: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.prefDesc,
    lineHeight: 15,
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#EAE0D4',
  },

  // Toggle
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: p.thumb,
    top: THUMB_MARGIN,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },

  pressed: {
    opacity: 0.6,
  },
});
