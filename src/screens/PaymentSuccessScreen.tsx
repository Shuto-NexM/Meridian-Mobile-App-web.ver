import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { PersistedPaymentState } from '../payment/types';
import {
  PAYMENT_AMOUNT,
  INVOICE_NUMBER,
  JOURNEY_TITLE,
} from '../payment/demoData';
import { formatPaidDate } from '../payment/paymentService';

interface PaymentSuccessScreenProps {
  paymentState: PersistedPaymentState;
  onViewReceipt: () => void;
  onReturnHome: () => void;
}

export function PaymentSuccessScreen({
  paymentState,
  onViewReceipt,
  onReturnHome,
}: PaymentSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  const paidDateDisplay = paymentState.paidAt
    ? formatPaidDate(paymentState.paidAt)
    : '';

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: insets.top + 40,
          paddingBottom: Math.max(insets.bottom, 24) + 24,
          flexGrow: 1,
          justifyContent: 'space-between',
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View>
        {/* ── Success mark ──────────────────────────────── */}
        <View style={styles.iconBlock}>
          <CheckCircleIcon />
        </View>

        {/* ── Header ────────────────────────────────────── */}
        <Text style={styles.eyebrow}>PAYMENT</Text>
        <Text style={styles.title}>Payment received</Text>
        <Text style={styles.supporting}>
          Thank you, Emily. Your final journey balance has been received.
        </Text>

        <View style={styles.divider} />

        {/* ── Receipt details ───────────────────────────── */}
        <View style={styles.detailsBlock}>
          <DetailRow label="Journey" value={JOURNEY_TITLE} />
          <DetailRow label="Invoice" value={INVOICE_NUMBER} />
          <DetailRow label="Amount paid" value={PAYMENT_AMOUNT} isAmount />
          {paidDateDisplay ? (
            <DetailRow label="Date" value={paidDateDisplay} />
          ) : null}
          {paymentState.method && (
            <DetailRow label="Method" value={paymentState.method.label} />
          )}
          {paymentState.receiptNumber && (
            <DetailRow label="Receipt" value={paymentState.receiptNumber} />
          )}
        </View>

        <View style={styles.divider} />

        {/* ── Sofia message ─────────────────────────────── */}
        <Text style={styles.sofiaNote}>
          Sofia will be in touch to confirm everything is in order for your journey.
        </Text>
      </View>

      {/* ── Actions ───────────────────────────────────── */}
      <View style={styles.actionsBlock}>
        <Pressable
          onPress={onViewReceipt}
          accessibilityRole="button"
          accessibilityLabel="View receipt"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
        >
          <Text style={styles.primaryButtonText}>View receipt →</Text>
        </Pressable>

        <Pressable
          onPress={onReturnHome}
          accessibilityRole="button"
          accessibilityLabel="Return to home"
          hitSlop={8}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.secondaryAction}>Return to Home →</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// ─── Detail row ───────────────────────────────────────────────────────────────

function DetailRow({
  label,
  value,
  isAmount = false,
}: {
  label: string;
  value: string;
  isAmount?: boolean;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={isAmount ? styles.detailAmount : styles.detailValue}>{value}</Text>
    </View>
  );
}

// ─── Icon ─────────────────────────────────────────────────────────────────────

function CheckCircleIcon() {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" fill="none">
      <Circle cx={24} cy={24} r={22} stroke={colors.gold} strokeWidth={1.5} />
      <Path
        d="M15 24.5l6.5 6.5 11.5-13"
        stroke={colors.gold}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const p = {
  eyebrow: '#A89278',
  supporting: '#7A6958',
  detailLabel: '#9A8878',
  detailValue: '#5A4A3A',
  secondaryAction: '#A8895C',
  sofiaNote: '#7A6958',
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  iconBlock: {
    marginBottom: 28,
  },

  eyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.eyebrow,
    marginBottom: 8,
  },
  title: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 30,
    lineHeight: 34,
    color: colors.ink,
    marginBottom: 8,
  },
  supporting: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: p.supporting,
    lineHeight: 19,
    marginBottom: 24,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 20,
  },

  detailsBlock: {
    gap: 10,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailLabel: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.detailLabel,
    flex: 1,
  },
  detailValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.detailValue,
    textAlign: 'right',
    flexShrink: 1,
  },
  detailAmount: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    color: colors.inkDeep,
    textAlign: 'right',
  },

  sofiaNote: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 14,
    lineHeight: 20,
    color: p.sofiaNote,
    marginBottom: 32,
  },

  actionsBlock: {
    gap: 18,
    marginTop: 16,
  },
  primaryButton: {
    backgroundColor: colors.inkDeep,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  primaryButtonPressed: {
    opacity: 0.75,
  },
  primaryButtonText: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: '#F3EDE2',
    letterSpacing: 0.02 * 13,
  },
  secondaryAction: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.secondaryAction,
    letterSpacing: 0.02 * 12,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.55,
  },
});
