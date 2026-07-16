import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies, spacing } from '../tokens';
import { DayDetailData, ItineraryItem } from '../day/types';

export type DayDetailNavigationRoute = 'Back' | 'BookingDetail' | 'Messages' | 'DayDetail';

interface DayDetailScreenProps {
  data: DayDetailData;
  onNavigate: (route: DayDetailNavigationRoute, params?: { bookingId?: string; dayId?: string }) => void;
}

export function DayDetailScreen({ data, onNavigate }: DayDetailScreenProps) {
  const insets = useSafeAreaInsets();

  // The first item is the "next" / most urgent when isToday
  const nextItemId = data.isToday ? data.items.find((i) => i.isInteractive)?.id : null;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        bounces
      >
        {/* ── Back header ─────────────────────────────────── */}
        <View style={[styles.backRow, { paddingTop: insets.top + 14 }]}>
          <Pressable
            onPress={() => onNavigate('Back')}
            accessibilityLabel="Back to Journey overview"
            accessibilityRole="button"
            hitSlop={12}
            style={styles.backBtn}
          >
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backLabel}>Journey</Text>
          </Pressable>
        </View>

        {/* ── Day header ──────────────────────────────────── */}
        <View style={styles.dayHeader}>
          {data.isToday && (
            <Text style={styles.todayEyebrow}>TODAY</Text>
          )}
          <Text style={styles.dateLabel}>{data.dateLabel}</Text>
          <Text style={styles.destinationLabel}>{data.destination}</Text>
        </View>

        {/* ── Intro ───────────────────────────────────────── */}
        <View style={styles.introRow}>
          <Text style={styles.introText}>{data.intro}</Text>
        </View>

        <View style={styles.divider} />

        {/* ── Itinerary ───────────────────────────────────── */}
        <View style={styles.itinerary}>
          {data.items.map((item, index) => {
            const isLast = index === data.items.length - 1;
            const isNext = item.id === nextItemId;
            return (
              <ItineraryRow
                key={item.id}
                item={item}
                isNext={isNext}
                isLast={isLast}
                onPress={
                  item.isInteractive
                    ? () => onNavigate('BookingDetail', { bookingId: item.bookingId ?? undefined })
                    : undefined
                }
              />
            );
          })}
        </View>

        <View style={styles.divider} />

        {/* ── Message Sofia ───────────────────────────────── */}
        <View style={styles.sofiaSection}>
          <Text style={styles.sofiaPrompt}>Need to adjust today's plans?</Text>
          <Pressable
            onPress={() => onNavigate('Messages', { dayId: data.id })}
            accessibilityLabel="Message Sofia about today's itinerary"
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.sofiaLink}>Message Sofia →</Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        {/* ── Day navigation ──────────────────────────────── */}
        <View style={styles.dayNav}>
          {data.prevDayId ? (
            <Pressable
              onPress={() => onNavigate('DayDetail', { dayId: data.prevDayId ?? undefined })}
              accessibilityLabel={`Previous day: ${data.prevDayLabel}`}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.dayNavPrev}
            >
              <Text style={styles.dayNavArrow}>←</Text>
              <Text style={styles.dayNavLabel}>{data.prevDayLabel}</Text>
            </Pressable>
          ) : (
            <View style={styles.dayNavSpacer} />
          )}

          {data.nextDayId ? (
            <Pressable
              onPress={() => onNavigate('DayDetail', { dayId: data.nextDayId ?? undefined })}
              accessibilityLabel={`Next day: ${data.nextDayLabel}`}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.dayNavNext}
            >
              <Text style={styles.dayNavLabel}>{data.nextDayLabel}</Text>
              <Text style={styles.dayNavArrow}>→</Text>
            </Pressable>
          ) : (
            <View style={styles.dayNavSpacer} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Itinerary row ────────────────────────────────────────────────────────────

interface ItineraryRowProps {
  item: ItineraryItem;
  isNext: boolean;
  isLast: boolean;
  onPress?: () => void;
}

function ItineraryRow({ item, isNext, isLast, onPress }: ItineraryRowProps) {
  if (item.type === 'leisure') {
    return (
      <View
        style={[styles.leisureRow, !isLast && styles.rowBorder]}
        accessibilityLabel={`${item.title}. ${item.subtitle ?? ''}`}
        accessibilityRole="text"
      >
        <View style={styles.timeCol}>
          {/* No time for leisure */}
        </View>
        <View style={styles.leisureContent}>
          <Text style={styles.leisureTitle}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.leisureSubtitle}>{item.subtitle}</Text>
          )}
        </View>
      </View>
    );
  }

  const accessLabel = buildAccessLabel(item);

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.itemRow,
        isNext && styles.itemRowNext,
        !isLast && styles.rowBorder,
      ]}
      accessibilityLabel={accessLabel}
      accessibilityRole="button"
      disabled={!onPress}
      hitSlop={0}
    >
      {/* Time column */}
      <View style={styles.timeCol}>
        {item.time && (
          <Text style={[styles.timeText, isNext && styles.timeTextNext]}>
            {item.time}
          </Text>
        )}
        {isNext && (
          <View style={styles.nextBadge}>
            <Text style={styles.nextBadgeText}>NEXT</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.itemContent}>
        <View style={styles.itemTitleRow}>
          <Text style={[styles.itemTitle, isNext && styles.itemTitleNext]}>
            {item.title}
          </Text>
          {item.status === 'updated' && (
            <View style={styles.updatedBadge} accessibilityLabel="Updated">
              <Text style={styles.updatedBadgeText}>UPDATED</Text>
            </View>
          )}
        </View>

        {item.urgency && (
          <Text style={styles.urgencyText}>{item.urgency}</Text>
        )}

        {item.subtitle && (
          <Text style={[styles.itemSubtitle, isNext && styles.itemSubtitleNext]}>
            {item.subtitle}
          </Text>
        )}

        {item.detail && (
          <Text style={styles.itemDetail}>{item.detail}</Text>
        )}
      </View>

      {/* Arrow */}
      {onPress && (
        <Text
          style={[styles.itemArrow, isNext && styles.itemArrowNext]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          →
        </Text>
      )}
    </Pressable>
  );
}

function buildAccessLabel(item: ItineraryItem): string {
  const parts: string[] = [];
  if (item.time) parts.push(item.time);
  parts.push(item.title);
  if (item.status === 'updated') parts.push('Updated');
  if (item.urgency) parts.push(item.urgency);
  if (item.subtitle) parts.push(item.subtitle);
  if (item.detail) parts.push(item.detail);
  return parts.join('. ');
}

// ─── Local palette ────────────────────────────────────────────────────────────

const d = {
  nextBg: '#EDE5D8',
  nextTime: '#8A7462',
  backLabel: '#8A7462',
  leisureTitle: '#9A8878',
  leisureSub: '#B0A090',
  sofiaPrompt: '#7A6958',
  dayNavLabel: '#8A7462',
  dayNavArrow: '#A89278',
  itemSubtitle: '#8A7462',
  itemDetail: '#9A8878',
  urgency: '#7A6958',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  scroll: {
    flex: 1,
  },

  // Back nav
  backRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 6,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
  },
  backArrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: d.backLabel,
  },
  backLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: d.backLabel,
    letterSpacing: 0.01 * 13,
  },

  // Day header
  dayHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    paddingBottom: 14,
  },
  todayEyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.16 * 9,
    textTransform: 'uppercase',
    color: colors.gold,
    marginBottom: 5,
  },
  dateLabel: {
    fontFamily: fontFamilies.serif,
    fontSize: 28,
    lineHeight: 30,
    color: colors.ink,
    marginBottom: 4,
  },
  destinationLabel: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.inkMuted,
    letterSpacing: 0.03 * 13,
  },

  // Intro
  introRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 18,
  },
  introText: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMid,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },

  // Itinerary
  itinerary: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
  },

  // Row shared border
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  // Normal item row
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    gap: 0,
  },
  itemRowNext: {
    backgroundColor: d.nextBg,
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
    marginTop: 0,
  },

  // Time column
  timeCol: {
    width: 52,
    flexShrink: 0,
    paddingTop: 1,
    gap: 4,
  },
  timeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    fontWeight: '500',
    color: colors.inkMuted,
    letterSpacing: 0.04 * 10,
  },
  timeTextNext: {
    color: d.nextTime,
  },
  nextBadge: {
    alignSelf: 'flex-start',
    borderWidth: 0.75,
    borderColor: colors.gold,
    paddingHorizontal: 4,
    paddingVertical: 1,
    marginTop: 2,
  },
  nextBadgeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 7,
    fontWeight: '500',
    letterSpacing: 0.12 * 7,
    textTransform: 'uppercase',
    color: colors.gold,
  },

  // Item content
  itemContent: {
    flex: 1,
    gap: 2,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 20,
  },
  itemTitleNext: {
    color: colors.inkDeep,
  },
  updatedBadge: {
    borderWidth: 0.75,
    borderColor: colors.gold,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  updatedBadgeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 7,
    fontWeight: '500',
    letterSpacing: 0.1 * 7,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  urgencyText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: d.urgency,
    marginTop: 1,
  },
  itemSubtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: d.itemSubtitle,
    lineHeight: 17,
  },
  itemSubtitleNext: {
    color: colors.inkMuted,
  },
  itemDetail: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: d.itemDetail,
    marginTop: 1,
  },

  // Arrow
  itemArrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.goldLight,
    flexShrink: 0,
    paddingTop: 4,
    paddingLeft: 8,
  },
  itemArrowNext: {
    color: colors.gold,
  },

  // Leisure row
  leisureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  leisureContent: {
    flex: 1,
    gap: 2,
  },
  leisureTitle: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.14 * 9,
    textTransform: 'uppercase',
    color: d.leisureTitle,
  },
  leisureSubtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: d.leisureSub,
  },

  // Message Sofia
  sofiaSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: 18,
    paddingBottom: 18,
    gap: 4,
  },
  sofiaPrompt: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: d.sofiaPrompt,
  },
  sofiaLink: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.gold,
    letterSpacing: 0.01 * 13,
  },

  // Day navigation
  dayNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: 18,
    paddingBottom: 4,
  },
  dayNavPrev: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dayNavNext: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dayNavSpacer: {
    flex: 1,
  },
  dayNavLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: d.dayNavLabel,
  },
  dayNavArrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: d.dayNavArrow,
  },
});
