import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { colors, fontFamilies, spacing } from '../tokens';
import { TravellingData, ItineraryItem } from '../home/types';
import { HomeNavigationRoute, HomeNavigateParams } from './HomeScreen';

interface HomeTravellingContentProps {
  data: TravellingData;
  onNavigate: (route: HomeNavigationRoute, params?: HomeNavigateParams) => void;
}

export function HomeTravellingContent({ data, onNavigate }: HomeTravellingContentProps) {
  const { width } = useWindowDimensions();
  // Short contextual image: 108px at 393px reference width
  const imageHeight = Math.round(width * 0.275);

  return (
    <>
      {/* ── 2 · Kyoto contextual image ──────────────────── */}
      {/* object-position: center 40% — achieved via overflow+translateY crop */}
      <View style={[styles.contextImageContainer, { height: imageHeight }]}>
        <Image
          source={{ uri: data.contextImageUri }}
          style={[styles.contextImage, { height: imageHeight * 1.25 }]}
          resizeMode="cover"
          accessibilityLabel={`${data.currentCity} — early morning`}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </View>

      {/* ── 3 · Today orientation ────────────────────────── */}
      <View style={styles.todayOrientation}>
        <Text style={styles.todayEyebrow}>Today</Text>
        <View style={styles.cityRow}>
          <Text style={styles.cityName}>{data.currentCity}</Text>
          <Text style={styles.weather}>{data.weather}</Text>
        </View>
        <Text style={styles.date}>{data.date}</Text>
      </View>

      <View style={styles.divider} />

      {/* ── 4 · Next Up ──────────────────────────────────── */}
      <View style={styles.nextUpSection}>
        <Text style={styles.nextUpEyebrow}>Next up</Text>
        <Text style={styles.nextUpTime}>{data.nextBooking.time}</Text>
        <Text style={styles.nextUpTitle}>{data.nextBooking.title}</Text>
        <Text style={styles.nextUpUrgency}>{data.nextBooking.urgency}</Text>
        <Text style={styles.nextUpPickup}>{data.nextBooking.pickup}</Text>
        <Pressable
          onPress={() => onNavigate('BookingDetail', { bookingId: 'japan-transfer-nanzenji' })}
          accessibilityRole="link"
          accessibilityLabel="View booking details"
          hitSlop={8}
          style={styles.nextUpLink}
        >
          <Text style={styles.actionLink}>View details →</Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      {/* ── 5 · Today's Journey ──────────────────────────── */}
      <View style={styles.todayJourneySection}>
        <Text style={styles.todayJourneyEyebrow}>Today's journey</Text>
        {data.todayItems.map((item, index) => (
          <ItineraryRow
            key={item.time}
            item={item}
            isFirst={index === 0}
            isLast={index === data.todayItems.length - 1}
          />
        ))}
        <View style={styles.viewFullDayRow}>
          <Pressable
            onPress={() => onNavigate('DayDetail')}
            accessibilityRole="link"
            accessibilityLabel="View full day itinerary"
            hitSlop={8}
          >
            <Text style={styles.actionLink}>View full day →</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.divider} />

      {/* ── 6 · Sofia access ─────────────────────────────── */}
      <View style={styles.sofiaSection}>
        <View style={styles.sofiaByline}>
          <View style={styles.sofiaAvatar}>
            <Text style={styles.sofiaAvatarText}>{data.concierge.initials}</Text>
          </View>
          <View>
            <Text style={styles.sofiaName}>
              {data.concierge.name}{' '}
              <Text style={styles.sofiaAvailability}>· {data.concierge.availability}</Text>
            </Text>
            <Text style={styles.sofiaRole}>{data.concierge.role}</Text>
          </View>
        </View>
        <Pressable
          onPress={() => onNavigate('Messages')}
          accessibilityRole="link"
          accessibilityLabel="Message Sofia"
          hitSlop={8}
        >
          <Text style={[styles.actionLink, styles.sofiaLink]}>Message Sofia →</Text>
        </Pressable>
      </View>
    </>
  );
}

// ─── Itinerary row ────────────────────────────────────────────────────────────

interface ItineraryRowProps {
  item: ItineraryItem;
  isFirst: boolean;
  isLast: boolean;
}

function ItineraryRow({ item, isFirst, isLast }: ItineraryRowProps) {
  return (
    <View
      style={[
        styles.itineraryRow,
        !isFirst && styles.itineraryRowTopPad,
        !isLast && styles.itineraryRowBorder,
        isFirst && styles.itineraryRowFirstBottomPad,
      ]}
    >
      <Text style={styles.itineraryTime}>{item.time}</Text>
      <View style={styles.itineraryContent}>
        <View style={styles.itineraryTitleRow}>
          <Text style={styles.itineraryTitle}>{item.title}</Text>
          {item.badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
          )}
        </View>
        {item.subtitle && <Text style={styles.itinerarySubtitle}>{item.subtitle}</Text>}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Contextual image — shorter than Pre-trip
  // Container clips to the desired height; image is taller to allow crop toward 40% vertical
  contextImageContainer: {
    width: '100%',
    overflow: 'hidden',
  },
  contextImage: {
    width: '100%',
  },

  // Today orientation
  todayOrientation: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  todayEyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.18 * 9,
    textTransform: 'uppercase',
    color: colors.gold,
    marginBottom: 5,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  cityName: {
    fontFamily: fontFamilies.serif,
    fontSize: 24,
    lineHeight: 24,
    color: colors.ink,
  },
  weather: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: colors.goldLight,
  },
  date: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: colors.inkLight,
    marginTop: 3,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },

  // Next Up
  nextUpSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 20,
  },
  nextUpEyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.16 * 9,
    textTransform: 'uppercase',
    color: colors.goldLight,
    marginBottom: 12,
  },
  nextUpTime: {
    fontFamily: fontFamilies.serifLight,
    fontSize: 28,
    lineHeight: 28,
    color: colors.ink,
    marginBottom: 6,
  },
  nextUpTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '400',
    color: colors.ink,
    marginBottom: 8,
  },
  nextUpUrgency: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.gold,
    marginBottom: 3,
  },
  nextUpPickup: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: colors.goldLight,
  },
  nextUpLink: {
    marginTop: 14,
  },

  // Today's Journey
  todayJourneySection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 20,
  },
  todayJourneyEyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.16 * 9,
    textTransform: 'uppercase',
    color: colors.goldLight,
    marginBottom: 16,
  },
  itineraryRow: {
    flexDirection: 'row',
    gap: 16,
  },
  itineraryRowFirstBottomPad: {
    paddingBottom: 13,
  },
  itineraryRowTopPad: {
    paddingTop: 13,
  },
  itineraryRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  itineraryTime: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    fontWeight: '500',
    color: colors.gold,
    minWidth: 34,
    letterSpacing: 0.04 * 10,
    paddingTop: 2,
    flexShrink: 0,
  },
  itineraryContent: {
    flex: 1,
  },
  itineraryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  itineraryTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 13 * 1.3,
  },
  itinerarySubtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: colors.goldLight,
    marginTop: 2,
  },
  badge: {
    borderWidth: 0.75,
    borderColor: colors.gold,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.11 * 8,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  viewFullDayRow: {
    alignItems: 'flex-end',
    marginTop: 16,
  },

  // Sofia
  sofiaSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: 16,
    paddingBottom: 34,
  },
  sofiaByline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },
  sofiaAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sofiaAvatarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    color: colors.avatarText,
    letterSpacing: 0.03 * 9,
  },
  sofiaName: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.ink,
    lineHeight: 13.75,
  },
  sofiaAvailability: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    color: colors.goldLight,
  },
  sofiaRole: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    color: colors.goldLight,
  },
  sofiaLink: {
    paddingLeft: 35,
  },

  // Shared
  actionLink: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.gold,
    letterSpacing: 0.02 * 11,
  },
});
