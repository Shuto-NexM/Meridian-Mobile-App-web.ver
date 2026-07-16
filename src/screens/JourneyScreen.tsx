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
import { JourneyData, JourneyDay, JourneyDestination } from '../journey/types';

export type JourneyNavigationRoute = 'DayDetail' | 'Notifications' | 'Profile';

interface JourneyScreenProps {
  data: JourneyData;
  onNavigate: (route: JourneyNavigationRoute, dayId?: string) => void;
}

export function JourneyScreen({ data, onNavigate }: JourneyScreenProps) {
  const insets = useSafeAreaInsets();
  const currentDestination = data.destinations.find(
    (d) => d.id === data.currentDestinationId,
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      bounces
    >
      {/* ── Header ─────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View>
          <Text style={styles.eyebrow}>Your journey</Text>
          <Text style={styles.journeyTitle}>{data.title}</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => onNavigate('Notifications')}
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            hitSlop={12}
          >
            <BellIcon />
          </Pressable>
          <Pressable
            onPress={() => onNavigate('Profile')}
            accessibilityLabel="Profile"
            accessibilityRole="button"
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>EW</Text>
          </Pressable>
        </View>
      </View>

      {/* ── Journey meta ────────────────────────────────── */}
      <View style={styles.journeyMeta}>
        <Text style={styles.journeyDates}>{data.dateRange} · {data.nights} nights</Text>
        <Text style={styles.journeyDestinations}>
          {data.destinations.map((d) => d.name).join(' · ')}
        </Text>
      </View>

      <View style={styles.divider} />

      {/* ── Destination progression ─────────────────────── */}
      <View style={styles.progression}>
        {data.destinations.map((dest) => (
          <DestinationColumn key={dest.id} destination={dest} />
        ))}
      </View>

      <View style={styles.divider} />

      {/* ── Now in current destination ───────────────────── */}
      {currentDestination && (
        <View style={styles.nowIn}>
          <Text style={styles.nowInLabel}>Now in {currentDestination.name}</Text>
          <Text style={styles.nowInDetail}>{data.nowInContext}</Text>
        </View>
      )}

      <View style={styles.divider} />

      {/* ── Itinerary chronology ─────────────────────────── */}
      <View style={styles.itinerary}>
        {data.destinations.map((dest, destIndex) => (
          <DestinationSection
            key={dest.id}
            destination={dest}
            isFirst={destIndex === 0}
            onDayPress={(dayId) => onNavigate('DayDetail', dayId)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

// ─── Destination column in progression row ────────────────────────────────────

function DestinationColumn({ destination }: { destination: JourneyDestination }) {
  const { status, name, dateRange } = destination;

  if (status === 'current') {
    return (
      <View style={styles.progCol}>
        <Text style={styles.progNowLabel}>Now</Text>
        <Text style={styles.progCurrentName}>{name}</Text>
        <Text style={styles.progCurrentDate}>{dateRange}</Text>
      </View>
    );
  }

  if (status === 'completed') {
    return (
      <View style={styles.progCol}>
        <Text style={styles.progCompletedName}>{name}</Text>
        <Text style={styles.progCompletedDate}>{dateRange}</Text>
      </View>
    );
  }

  // upcoming
  return (
    <View style={styles.progCol}>
      <Text style={styles.progUpcomingName}>{name}</Text>
      <Text style={styles.progUpcomingDate}>{dateRange}</Text>
    </View>
  );
}

// ─── Destination section in itinerary ────────────────────────────────────────

interface DestinationSectionProps {
  destination: JourneyDestination;
  isFirst: boolean;
  onDayPress: (dayId: string) => void;
}

function DestinationSection({ destination, isFirst, onDayPress }: DestinationSectionProps) {
  const isCompleted = destination.status === 'completed';

  return (
    <View style={!isFirst ? styles.destSectionSpaced : undefined}>
      {/* Section header: label · rule · dates */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionHeaderLabel, isCompleted && styles.sectionHeaderLabelPast]}>
          {destination.name}
        </Text>
        <View
          style={[
            styles.sectionHeaderRule,
            isCompleted ? styles.sectionHeaderRulePast : styles.sectionHeaderRuleCurrent,
          ]}
        />
        <Text style={[styles.sectionHeaderDates, isCompleted && styles.sectionHeaderDatesPast]}>
          {destination.dateRange}
        </Text>
      </View>

      {/* Days */}
      {destination.days.map((day, index) => (
        <DayRow
          key={day.id}
          day={day}
          isLast={index === destination.days.length - 1}
          onPress={() => onDayPress(day.id)}
        />
      ))}
    </View>
  );
}

// ─── Day row ─────────────────────────────────────────────────────────────────

interface DayRowProps {
  day: JourneyDay;
  isLast: boolean;
  onPress: () => void;
}

function DayRow({ day, isLast, onPress }: DayRowProps) {
  if (day.status === 'today') {
    return (
      <Pressable
        onPress={onPress}
        style={[styles.dayRowToday, !isLast && styles.dayRowBorderCurrent]}
        accessibilityRole="button"
        accessibilityLabel={`${day.dateLabel}, today — ${day.summary}`}
        hitSlop={0}
      >
        {/* Header row: [Today badge + date] [View today →] */}
        <View style={styles.todayHeader}>
          <View style={styles.todayHeaderLeft}>
            <View style={styles.todayBadge}>
              <Text style={styles.todayBadgeText}>Today</Text>
            </View>
            <Text style={styles.todayDateLabel}>{day.dateLabel}</Text>
          </View>
          <Text style={styles.viewTodayLink}>View today →</Text>
        </View>
        <Text style={styles.todaySummary}>{day.summary}</Text>
      </Pressable>
    );
  }

  if (day.status === 'completed') {
    return (
      <Pressable
        onPress={onPress}
        style={[
          styles.dayRowBase,
          { paddingVertical: isLast ? 11 : 9 },
          !isLast && styles.dayRowBorderPast,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${day.dateLabel} — ${day.summary}`}
        hitSlop={0}
      >
        <View style={styles.dayRowInner}>
          <View style={styles.dayRowContent}>
            <Text style={styles.pastDateLabel}>{day.dateLabel}</Text>
            <Text style={styles.pastSummary}>{day.summary}</Text>
          </View>
          <Text style={styles.pastArrow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">→</Text>
        </View>
      </Pressable>
    );
  }

  // current or upcoming
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.dayRowBase,
        { paddingVertical: 11 },
        !isLast && styles.dayRowBorderCurrent,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${day.dateLabel} — ${day.summary}`}
      hitSlop={0}
    >
      <View style={styles.dayRowInner}>
        <View style={styles.dayRowContent}>
          <Text style={styles.activeDateLabel}>{day.dateLabel}</Text>
          <Text style={styles.activeSummary}>{day.summary}</Text>
        </View>
        <Text style={styles.activeArrow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">→</Text>
      </View>
    </Pressable>
  );
}

// ─── Icon ────────────────────────────────────────────────────────────────────

function BellIcon() {
  return (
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
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

// Journey-specific palette values (scoped here, not added to global tokens
// as they are densely context-specific to the chronological hierarchy)
const j = {
  // Completed / past
  pastName: '#B8A894',
  pastDate: '#C8BAA8',
  pastDestDate: '#C4B4A2',
  pastArrowColor: '#D4C6B8',
  pastDivider: '#EDE5D8',
  pastSectionLabel: '#B09A86',
  pastSectionRule: '#E8DDD0',
  pastSectionDates: '#C0B0A0',
  // Upcoming destination name
  upcomingName: '#9A8472',
  // Active / current days and upcoming destination dates
  activeDayColor: '#7A6958',    // = colors.inkMuted
  activeArrowColor: '#A89278',  // = colors.goldLight
  activeSectionLabel: '#8A7462', // = colors.inkLight
  activeSectionDates: '#9A8472',
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
  },
  eyebrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.goldLight,
    marginBottom: 4,
  },
  journeyTitle: {
    fontFamily: fontFamilies.serif,
    fontSize: 26,
    lineHeight: 26,
    color: colors.ink,
  },
  headerActions: {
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

  // Journey meta
  journeyMeta: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 16,
  },
  journeyDates: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: colors.inkMuted,
  },
  journeyDestinations: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: j.upcomingName,
    letterSpacing: 0.05 * 11,
    marginTop: 2,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },

  // Destination progression row
  progression: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingTop: 14,
    paddingBottom: 16,
  },
  progCol: {
    flex: 1,
  },
  progNowLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.14 * 8,
    textTransform: 'uppercase',
    color: colors.gold,
    marginBottom: 2,
  },
  progCurrentName: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    lineHeight: 18,
    color: colors.ink,
    marginBottom: 3,
  },
  progCurrentDate: {
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    color: colors.inkMuted,
  },
  progCompletedName: {
    fontFamily: fontFamilies.serif,
    fontSize: 15,
    lineHeight: 15,
    color: j.pastName,
    marginBottom: 3,
  },
  progCompletedDate: {
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    color: j.pastDestDate,
  },
  progUpcomingName: {
    fontFamily: fontFamilies.serif,
    fontSize: 15,
    lineHeight: 15,
    color: j.upcomingName,
    marginBottom: 3,
  },
  progUpcomingDate: {
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    color: colors.goldLight,
  },

  // Now in destination
  nowIn: {
    paddingHorizontal: spacing.lg,
    paddingTop: 13,
    paddingBottom: 14,
  },
  nowInLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.16 * 9,
    textTransform: 'uppercase',
    color: colors.gold,
    marginBottom: 3,
  },
  nowInDetail: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: colors.inkMuted,
  },

  // Itinerary wrapper
  itinerary: {
    paddingHorizontal: spacing.lg,
    paddingTop: 20,
  },

  // Destination section spacing
  destSectionSpaced: {
    marginTop: 20,
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionHeaderLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.13 * 9,
    textTransform: 'uppercase',
    color: j.activeSectionLabel,
  },
  sectionHeaderLabelPast: {
    color: j.pastSectionLabel,
  },
  sectionHeaderRule: {
    flex: 1,
    height: 1,
  },
  sectionHeaderRuleCurrent: {
    backgroundColor: colors.divider,
  },
  sectionHeaderRulePast: {
    backgroundColor: j.pastSectionRule,
  },
  sectionHeaderDates: {
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    color: j.activeSectionDates,
  },
  sectionHeaderDatesPast: {
    color: j.pastSectionDates,
  },

  // Base day row
  dayRowBase: {
    paddingHorizontal: 0,
  },
  dayRowInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  dayRowContent: {
    flex: 1,
  },
  dayRowBorderPast: {
    borderBottomWidth: 1,
    borderBottomColor: j.pastDivider,
  },
  dayRowBorderCurrent: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  // Completed day
  pastDateLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9.5,
    fontWeight: '500',
    color: j.pastDate,
    letterSpacing: 0.06 * 9.5,
    marginBottom: 2,
  },
  pastSummary: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: j.pastName,
    lineHeight: 11 * 1.4,
  },
  pastArrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: j.pastArrowColor,
    flexShrink: 0,
    paddingTop: 1,
  },

  // Active / upcoming day
  activeDateLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9.5,
    fontWeight: '500',
    color: j.activeDayColor,
    letterSpacing: 0.06 * 9.5,
    marginBottom: 3,
  },
  activeSummary: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: j.activeDayColor,
    lineHeight: 12 * 1.4,
  },
  activeArrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: j.activeArrowColor,
    flexShrink: 0,
    paddingTop: 1,
  },

  // Today row
  dayRowToday: {
    paddingVertical: 15,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  todayHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  todayBadge: {
    borderWidth: 0.75,
    borderColor: colors.gold,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  todayBadgeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.1 * 8,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  todayDateLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9.5,
    fontWeight: '500',
    color: colors.gold,
    letterSpacing: 0.06 * 9.5,
  },
  viewTodayLink: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: colors.gold,
    letterSpacing: 0.02 * 10,
  },
  todaySummary: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 13 * 1.45,
  },
});
