import React from 'react';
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
import { AppNotification } from '../notifications/types';
import { TODAY_NOTIFICATION_IDS } from '../notifications/demoData';

export type NotificationsNavigationRoute =
  | 'Back'
  | 'DayDetail'
  | 'Messages'
  | 'DocumentDetail'
  | 'Journey'
  | 'Payment';

interface NotificationsScreenProps {
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (
    route: NotificationsNavigationRoute,
    params?: { dayId?: string; documentId?: string },
  ) => void;
}

export function NotificationsScreen({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}: NotificationsScreenProps) {
  const insets = useSafeAreaInsets();

  const todayItems = notifications.filter((n) => TODAY_NOTIFICATION_IDS.has(n.id));
  const earlierItems = notifications.filter((n) => !TODAY_NOTIFICATION_IDS.has(n.id));

  function handleNotificationPress(notif: AppNotification) {
    onMarkRead(notif.id);
    switch (notif.targetType) {
      case 'day_detail':
        onNavigate('DayDetail', { dayId: notif.targetId ?? undefined });
        break;
      case 'messages':
        onNavigate('Messages');
        break;
      case 'document_detail':
        onNavigate('DocumentDetail', { documentId: notif.targetId ?? undefined });
        break;
      case 'journey':
        onNavigate('Journey');
        break;
      case 'payment':
        onNavigate('Payment');
        break;
      default:
        onNavigate('Back');
    }
  }

  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      {/* ── Header ──────────────────────────────────────── */}
      <View style={styles.header}>
        <Pressable
          onPress={() => onNavigate('Back')}
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={12}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <View style={styles.headerMid}>
          <Text style={styles.eyebrow}>NOTIFICATIONS</Text>
          <Text style={styles.heading}>Updates</Text>
        </View>

        <Pressable
          onPress={onMarkAllRead}
          disabled={!hasUnread}
          accessibilityLabel="Mark all notifications as read"
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={[styles.markAllText, !hasUnread && styles.markAllDisabled]}>
            Mark all as read
          </Text>
        </Pressable>
      </View>

      <View style={styles.headerDivider} />

      {/* ── Notification list ────────────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* TODAY */}
        <Text style={styles.groupLabel}>TODAY</Text>
        <View style={styles.group}>
          {todayItems.map((notif, index) => (
            <React.Fragment key={notif.id}>
              <NotificationRow
                notification={notif}
                onPress={() => handleNotificationPress(notif)}
              />
              {index < todayItems.length - 1 && <View style={styles.rowDivider} />}
            </React.Fragment>
          ))}
        </View>

        {/* EARLIER */}
        <Text style={[styles.groupLabel, styles.groupLabelSpaced]}>EARLIER</Text>
        <View style={styles.group}>
          {earlierItems.map((notif, index) => (
            <React.Fragment key={notif.id}>
              <NotificationRow
                notification={notif}
                onPress={() => handleNotificationPress(notif)}
              />
              {index < earlierItems.length - 1 && <View style={styles.rowDivider} />}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Notification row ─────────────────────────────────────────────────────────

interface NotificationRowProps {
  notification: AppNotification;
  onPress: () => void;
}

function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const a11yLabel = notification.isRead
    ? `${notification.typeLabel}, ${notification.title}, ${notification.timestamp}`
    : `Unread notification, ${notification.title}, ${notification.timestamp}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={a11yLabel}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {/* Unread dot */}
      <View style={styles.unreadDotCol}>
        {!notification.isRead && <View style={styles.unreadDot} />}
      </View>

      {/* Content */}
      <View style={styles.rowContent}>
        <Text style={styles.rowTypeLabel}>{notification.typeLabel.toUpperCase()}</Text>
        <Text style={styles.rowTitle}>{notification.title}</Text>
        <Text style={styles.rowBody} numberOfLines={2}>{notification.body}</Text>
        <Text style={styles.rowTimestamp}>{notification.timestamp}</Text>
      </View>

      {/* Arrow */}
      <View
        style={styles.arrowCol}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ChevronIcon />
      </View>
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
  markAll: '#A8895C',
  markAllDisabled: '#C8B8A8',
  groupLabel: '#A89278',
  typeLabel: '#A89278',
  rowBody: '#7A6958',
  rowTimestamp: '#9A8878',
  unreadDot: '#A8895C',
  rowDivider: '#E8DDD0',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },

  // Header
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
    gap: 6,
  },
  headerMid: {
    marginTop: 4,
  },
  backText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    letterSpacing: 0.01 * 12,
  },
  eyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.eyebrow,
    marginBottom: 4,
  },
  heading: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 24,
    color: colors.ink,
    lineHeight: 30,
  },
  markAllText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.markAll,
    letterSpacing: 0.01 * 11,
  },
  markAllDisabled: {
    color: p.markAllDisabled,
  },
  headerDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
    marginBottom: 0,
  },

  // List
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 22,
    paddingHorizontal: spacing.lg,
  },

  // Group
  groupLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.groupLabel,
    marginBottom: 10,
  },
  groupLabelSpaced: {
    marginTop: 28,
  },
  group: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },

  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 15,
  },
  unreadDotCol: {
    width: 16,
    paddingTop: 5,
    alignItems: 'center',
    flexShrink: 0,
  },
  unreadDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: p.unreadDot,
  },
  rowContent: {
    flex: 1,
    paddingRight: 10,
    gap: 2,
  },
  rowTypeLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.typeLabel,
    marginBottom: 3,
  },
  rowTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 18,
    marginBottom: 3,
  },
  rowBody: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.rowBody,
    lineHeight: 17,
    marginBottom: 5,
  },
  rowTimestamp: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.rowTimestamp,
  },
  arrowCol: {
    paddingTop: 3,
    flexShrink: 0,
  },
  rowDivider: {
    height: 1,
    backgroundColor: p.rowDivider,
  },

  pressed: {
    opacity: 0.55,
  },
});
