import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { PreTripData } from '../home/types';

import { HomeNavigationRoute } from './HomeScreen';

interface HomePreTripContentProps {
  data: PreTripData;
  onNavigate: (route: HomeNavigationRoute, params?: import('./HomeScreen').HomeNavigateParams) => void;
  paymentPaid?: boolean;
}

export function HomePreTripContent({ data, onNavigate, paymentPaid = false }: HomePreTripContentProps) {
  const { width } = useWindowDimensions();
  const imageHeight = Math.round(width * 0.635); // ~248/390

  return (
    <>
      {/* ── Journey image ─── */}
      <View>
        <Image
          source={{ uri: data.journeyImageUri }}
          style={[styles.journeyImage, { height: imageHeight }]}
          resizeMode="cover"
          accessibilityLabel="Japan in Autumn — Fushimi Inari, Kyoto at dawn"
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <LinearGradient
          colors={['transparent', 'rgba(29,12,6,0.18)']}
          locations={[0.55, 1.0]}
          style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
        />
      </View>

      {/* ── Journey metadata ─── */}
      <View style={styles.journeyMeta}>
        <Text style={styles.journeyEyebrow}>{data.journeyEyebrow}</Text>
        <Text style={styles.journeyTitle}>{data.journeyTitle}</Text>
        <Text style={styles.journeyDates}>{data.journeyDates}</Text>
        <Text style={styles.journeyDestinations}>{data.journeyDestinations}</Text>
        <View style={styles.journeyFooter}>
          <Text style={styles.journeyCountdown}>{data.daysUntilDeparture}</Text>
          <Pressable
            onPress={() => onNavigate('Journey')}
            accessibilityRole="link"
            accessibilityLabel="View journey"
            hitSlop={8}
          >
            <Text style={styles.actionLink}>View journey →</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.divider} />

      {/* ── Payment ─── */}
      {paymentPaid ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Payment</Text>
          <View style={styles.paymentRow}>
            <View style={styles.paymentLeft}>
              <Text style={styles.paymentDesc}>{data.payment.description}</Text>
              <View style={styles.paymentAmountRow}>
                <Text style={styles.paymentAmount}>{data.payment.amount}</Text>
                <Text style={[styles.paymentDue, styles.paidLabel]}>Paid</Text>
              </View>
            </View>
            <Pressable
              onPress={() => onNavigate('Payment')}
              accessibilityRole="link"
              accessibilityLabel="View payment details"
              hitSlop={8}
            >
              <Text style={styles.actionLink}>View details →</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Outstanding</Text>
          <View style={styles.paymentRow}>
            <View style={styles.paymentLeft}>
              <Text style={styles.paymentDesc}>{data.payment.description}</Text>
              <View style={styles.paymentAmountRow}>
                <Text style={styles.paymentAmount}>{data.payment.amount}</Text>
                <Text style={styles.paymentDue}>{data.payment.due}</Text>
              </View>
            </View>
            <Pressable
              onPress={() => onNavigate('Payment')}
              accessibilityRole="link"
              accessibilityLabel="Review payment"
              hitSlop={8}
            >
              <Text style={styles.actionLink}>Review payment →</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.divider} />

      {/* ── Sofia update ─── */}
      <View style={[styles.section, { paddingBottom: 18 }]}>
        <View style={styles.sofiaByline}>
          <View style={styles.sofiaAvatar}>
            <Text style={styles.sofiaAvatarText}>{data.concierge.initials}</Text>
          </View>
          <View>
            <Text style={styles.sofiaName}>
              {data.concierge.name}{' '}
              <Text style={styles.sofiaTimestamp}>· {data.concierge.timestamp}</Text>
            </Text>
            <Text style={styles.sofiaRole}>{data.concierge.role}</Text>
          </View>
        </View>
        <Text style={styles.sofiaQuote}>{data.concierge.message}</Text>
        <Pressable
          onPress={() => onNavigate('Messages')}
          accessibilityRole="link"
          accessibilityLabel="Open messages"
          hitSlop={8}
        >
          <Text style={[styles.actionLink, styles.sofiaLink]}>Open messages →</Text>
        </Pressable>
      </View>

      {/* ── Documents status ─── */}
      {data.documentsReady && (
        <View style={styles.documentsSection}>
          <View style={styles.divider} />
          <View style={styles.documentsRow}>
            <CheckCircleIcon />
            <Text style={styles.documentsText}>Travel documents ready</Text>
          </View>
        </View>
      )}
    </>
  );
}

function CheckCircleIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Circle cx={7} cy={7} r={6} stroke={colors.gold} strokeWidth={1.1} />
      <Path
        d="M4.5 7.2l1.8 1.8 3.2-3.4"
        stroke={colors.gold}
        strokeWidth={1.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  journeyImage: {
    width: '100%',
    objectFit: 'cover',
  },
  journeyMeta: {
    paddingHorizontal: spacing.lg,
    paddingTop: 11,
    paddingBottom: spacing.base,
  },
  journeyEyebrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    letterSpacing: 0.22 * 10,
    color: colors.gold,
    marginBottom: 6,
  },
  journeyTitle: {
    fontFamily: fontFamilies.serifLightItalic,
    fontSize: 30,
    lineHeight: 32,
    color: colors.ink,
    marginBottom: 9,
  },
  journeyDates: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: colors.inkLight,
    marginBottom: 2,
  },
  journeyDestinations: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: colors.inkFaint,
    letterSpacing: 0.06 * 11,
  },
  journeyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  journeyCountdown: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    color: colors.goldLight,
  },
  actionLink: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.gold,
    letterSpacing: 0.02 * 11,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
  },
  sectionLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: colors.goldLight,
    marginBottom: 8,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  paymentLeft: {
    flex: 1,
  },
  paymentDesc: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: colors.inkMid,
    marginBottom: 3,
  },
  paymentAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  paymentAmount: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    lineHeight: 18,
    color: colors.inkDeep,
  },
  paymentDue: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '400',
    color: colors.goldLight,
  },
  paidLabel: {
    color: '#3A6E42',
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
  sofiaTimestamp: {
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
  sofiaQuote: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.inkDeep,
    paddingLeft: 35,
    marginBottom: 10,
  },
  sofiaLink: {
    paddingLeft: 35,
  },
  documentsSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 38,
  },
  documentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: spacing.base,
  },
  documentsText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: colors.goldLight,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },
});
