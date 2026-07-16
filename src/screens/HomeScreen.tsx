import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { HomeData } from '../home/types';
import { HomePreTripContent } from './HomePreTripContent';
import { HomeTravellingContent } from './HomeTravellingContent';

export type HomeNavigationRoute =
  | 'Journey'
  | 'Payment'
  | 'Messages'
  | 'Notifications'
  | 'Profile'
  | 'BookingDetail'
  | 'DayDetail';

export interface HomeNavigateParams {
  bookingId?: string;
  dayId?: string;
}

interface HomeScreenProps {
  data: HomeData;
  hasUnreadNotifications?: boolean;
  onNavigate: (route: HomeNavigationRoute, params?: HomeNavigateParams) => void;
  paymentPaid?: boolean;
}

export function HomeScreen({ data, hasUnreadNotifications, onNavigate, paymentPaid }: HomeScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: spacing.lg }}
      showsVerticalScrollIndicator={false}
      bounces
    >
      {/* ── Greeting — shared across all home states ────── */}
      <View style={[styles.greeting, { paddingTop: insets.top + 20 }]}>
        <View>
          <Text style={styles.greetingEyebrow}>{data.greetingTime}</Text>
          <Text style={styles.greetingName}>{data.travellerName}</Text>
        </View>
        <View style={styles.greetingActions}>
          <Pressable
            onPress={() => onNavigate('Notifications')}
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            hitSlop={12}
          >
            <BellWithDot hasUnread={hasUnreadNotifications ?? false} />
          </Pressable>
          <Pressable
            onPress={() => onNavigate('Profile')}
            accessibilityLabel="Profile"
            accessibilityRole="button"
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{data.travellerInitials}</Text>
          </Pressable>
        </View>
      </View>

      {/* ── State-specific content ────────────────────────── */}
      {data.state === 'pre_trip' && (
        <HomePreTripContent data={data} onNavigate={onNavigate} paymentPaid={paymentPaid} />
      )}
      {data.state === 'travelling' && (
        <HomeTravellingContent data={data} onNavigate={onNavigate} />
      )}
    </ScrollView>
  );
}

// ─── Shared icon ─────────────────────────────────────────────────────────────

function BellWithDot({ hasUnread }: { hasUnread: boolean }) {
  return (
    <View style={{ position: 'relative' }}>
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Path
          d="M10 2.5C7.52 2.5 5.5 4.52 5.5 7v4.2L4 13.5h12l-1.5-2.3V7C14.5 4.52 12.48 2.5 10 2.5Z"
          stroke={colors.inkMuted}
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M8.2 13.5c0 1 .8 1.8 1.8 1.8s1.8-.8 1.8-1.8"
          stroke={colors.inkMuted}
          strokeWidth={1.2}
          strokeLinecap="round"
        />
      </Svg>
      {hasUnread && (
        <View style={bellDotStyle} />
      )}
    </View>
  );
}

const bellDotStyle = {
  position: 'absolute' as const,
  top: 0,
  right: -1,
  width: 5,
  height: 5,
  borderRadius: 2.5,
  backgroundColor: colors.gold,
  borderWidth: 1,
  borderColor: colors.screenBg,
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  greeting: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.base,
  },
  greetingEyebrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.goldLight,
    marginBottom: 4,
  },
  greetingName: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 28,
    lineHeight: 28,
    color: colors.ink,
  },
  greetingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 5,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    fontWeight: '500',
    color: colors.avatarText,
    letterSpacing: 0.04 * 10,
  },
});
