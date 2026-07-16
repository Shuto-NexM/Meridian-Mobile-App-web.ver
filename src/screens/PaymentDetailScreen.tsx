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
import {
  PAYMENT_AMOUNT,
  INVOICE_NUMBER,
  PAYMENT_DESCRIPTION,
  PAYMENT_DUE_DISPLAY,
  JOURNEY_TITLE,
} from '../payment/demoData';
import { PersistedPaymentState } from '../payment/types';
import { formatPaidDate } from '../payment/paymentService';

export type PaymentDetailNavigationRoute =
  | 'Back'
  | 'Continue'
  | 'ViewInvoice'
  | 'MessageSofia';

interface PaymentDetailScreenProps {
  paymentState: PersistedPaymentState;
  onNavigate: (route: PaymentDetailNavigationRoute) => void;
}

export function PaymentDetailScreen({ paymentState, onNavigate }: PaymentDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const isPaid = paymentState.status === 'paid';

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 24) + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Back ──────────────────────────────────────── */}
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

      {/* ── Header ────────────────────────────────────── */}
      <Text style={styles.eyebrow}>PAYMENT</Text>
      <Text style={styles.title}>{PAYMENT_DESCRIPTION}</Text>
      <Text style={styles.journeyLabel}>{JOURNEY_TITLE}</Text>

      <View style={styles.divider} />

      {/* ── Amount block ──────────────────────────────── */}
      <View style={styles.amountBlock}>
        <View style={styles.amountRow}>
          <Text style={styles.amount}>{PAYMENT_AMOUNT}</Text>
          {isPaid ? (
            <View style={styles.paidBadge}>
              <Text style={styles.paidBadgeText}>PAID</Text>
            </View>
          ) : (
            <Text style={styles.dueLabel}>{PAYMENT_DUE_DISPLAY}</Text>
          )}
        </View>
        <Text style={styles.invoiceRef}>Invoice {INVOICE_NUMBER}</Text>
        {isPaid && paymentState.paidAt && (
          <Text style={styles.paidDate}>
            Paid on {formatPaidDate(paymentState.paidAt)}
          </Text>
        )}
        {isPaid && paymentState.method && (
          <Text style={styles.paidMethod}>{paymentState.method.label}</Text>
        )}
        {isPaid && paymentState.receiptNumber && (
          <Text style={styles.receiptRef}>Receipt {paymentState.receiptNumber}</Text>
        )}
      </View>

      <View style={styles.divider} />

      {/* ── Breakdown ─────────────────────────────────── */}
      <View style={styles.breakdownSection}>
        <Text style={styles.sectionLabel}>JOURNEY BALANCE</Text>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownDesc}>Japan in Autumn · 14–25 October 2026</Text>
          <Text style={styles.breakdownAmount}>{PAYMENT_AMOUNT}</Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownDesc}>Less deposits paid</Text>
          <Text style={styles.breakdownAmount}>−£0</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total due</Text>
          <Text style={styles.totalAmount}>{PAYMENT_AMOUNT}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* ── Actions ───────────────────────────────────── */}
      {isPaid ? (
        <View style={styles.actionsSection}>
          <Pressable
            onPress={() => onNavigate('ViewInvoice')}
            accessibilityRole="button"
            accessibilityLabel="View invoice"
            hitSlop={8}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.secondaryAction}>View invoice →</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.actionsSection}>
          <Pressable
            onPress={() => onNavigate('Continue')}
            accessibilityRole="button"
            accessibilityLabel="Continue to payment"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
          >
            <Text style={styles.primaryButtonText}>Continue to payment →</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigate('ViewInvoice')}
            accessibilityRole="button"
            accessibilityLabel="View invoice"
            hitSlop={8}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.secondaryAction}>View invoice →</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigate('MessageSofia')}
            accessibilityRole="button"
            accessibilityLabel="Message Sofia"
            hitSlop={8}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.secondaryAction}>Message Sofia →</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const p = {
  eyebrow: '#A89278',
  dueLabel: '#A89278',
  invoiceRef: '#9A8878',
  paidDate: '#7A6958',
  breakdownDesc: '#7A6958',
  breakdownAmount: '#5A4A3A',
  sectionLabel: '#A89278',
  paidBadgeBg: '#D4EAD6',
  paidBadgeText: '#3A6E42',
  secondaryAction: '#A8895C',
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  backRow: {
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  backText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
  },
  headerDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 24,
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
    fontSize: 26,
    lineHeight: 30,
    color: colors.ink,
    marginBottom: 4,
  },
  journeyLabel: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.inkMuted,
    marginBottom: 20,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 20,
  },

  amountBlock: {
    marginBottom: 20,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
  },
  amount: {
    fontFamily: fontFamilies.serif,
    fontSize: 32,
    lineHeight: 36,
    color: colors.inkDeep,
  },
  dueLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: p.dueLabel,
  },
  paidBadge: {
    backgroundColor: p.paidBadgeBg,
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  paidBadgeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.1 * 8,
    color: p.paidBadgeText,
  },
  invoiceRef: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.invoiceRef,
    marginBottom: 3,
  },
  paidDate: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.paidDate,
    marginBottom: 2,
  },
  paidMethod: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.paidDate,
    marginBottom: 2,
  },
  receiptRef: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.invoiceRef,
  },

  breakdownSection: {
    marginBottom: 20,
    gap: 10,
  },
  sectionLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.sectionLabel,
    marginBottom: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  breakdownDesc: {
    flex: 1,
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.breakdownDesc,
    lineHeight: 17,
  },
  breakdownAmount: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.breakdownAmount,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: 10,
    marginTop: 2,
  },
  totalLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    fontWeight: '500',
    color: colors.ink,
  },
  totalAmount: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    color: colors.inkDeep,
  },

  actionsSection: {
    gap: 18,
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
  },

  pressed: {
    opacity: 0.55,
  },
});
