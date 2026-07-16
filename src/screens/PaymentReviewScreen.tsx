import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies, spacing } from '../tokens';
import { MaskedPaymentMethod } from '../payment/types';
import {
  PAYMENT_AMOUNT,
  INVOICE_NUMBER,
  PAYMENT_DESCRIPTION,
  PAYMENT_DUE_DISPLAY,
  JOURNEY_TITLE,
} from '../payment/demoData';
import { submitDemoPayment, PaymentResult } from '../payment/paymentService';

interface PaymentReviewScreenProps {
  method: MaskedPaymentMethod;
  rawCardNumber: string;
  onBack: () => void;
  onSuccess: (result: Required<Pick<PaymentResult, 'receiptNumber' | 'paidAt'>>) => void;
}

export function PaymentReviewScreen({
  method,
  rawCardNumber,
  onBack,
  onSuccess,
}: PaymentReviewScreenProps) {
  const insets = useSafeAreaInsets();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (processing) return;
    setProcessing(true);
    setError(null);

    const result = await submitDemoPayment(rawCardNumber, method);
    setProcessing(false);

    if (result.success && result.receiptNumber && result.paidAt) {
      onSuccess({ receiptNumber: result.receiptNumber, paidAt: result.paidAt });
    } else {
      setError(result.error ?? 'Payment could not be completed. Please try again.');
    }
  }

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
        onPress={onBack}
        accessibilityLabel="Back"
        accessibilityRole="button"
        hitSlop={12}
        disabled={processing}
        style={({ pressed }) => [
          styles.backRow,
          pressed && !processing && styles.pressed,
          processing && styles.backDisabled,
        ]}
      >
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <View style={styles.headerDivider} />

      {/* ── Header ────────────────────────────────────── */}
      <Text style={styles.eyebrow}>PAYMENT</Text>
      <Text style={styles.title}>Confirm payment</Text>
      <Text style={styles.supporting}>
        Review your details before confirming.
      </Text>

      <View style={styles.divider} />

      {/* ── Summary ───────────────────────────────────── */}
      <View style={styles.summaryBlock}>
        <SummaryRow label="Journey" value={JOURNEY_TITLE} />
        <SummaryRow label="Invoice" value={INVOICE_NUMBER} />
        <SummaryRow label="Description" value={PAYMENT_DESCRIPTION} />
        <SummaryRow label="Due" value={PAYMENT_DUE_DISPLAY} />
        <SummaryRow label="Payment method" value={method.label} />
        <View style={styles.summaryDivider} />
        <SummaryRow label="Total" value={PAYMENT_AMOUNT} isTotal />
      </View>

      <View style={styles.divider} />

      {/* ── Demo notice ───────────────────────────────── */}
      <View style={styles.demoNotice}>
        <Text style={styles.demoNoticeText}>
          Demo · Your card will not be charged.
        </Text>
      </View>

      {/* ── Error ─────────────────────────────────────── */}
      {error && (
        <View style={styles.errorBlock}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* ── CTA ───────────────────────────────────────── */}
      <Pressable
        onPress={handleConfirm}
        accessibilityRole="button"
        accessibilityLabel="Confirm payment"
        accessibilityState={{ disabled: processing }}
        disabled={processing}
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && !processing && styles.primaryButtonPressed,
          processing && styles.primaryButtonDisabled,
        ]}
      >
        {processing ? (
          <View style={styles.processingRow}>
            <ActivityIndicator size="small" color="#F3EDE2" />
            <Text style={styles.primaryButtonText}>Processing…</Text>
          </View>
        ) : (
          <Text style={styles.primaryButtonText}>Confirm payment</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

// ─── Summary row ─────────────────────────────────────────────────────────────

function SummaryRow({
  label,
  value,
  isTotal = false,
}: {
  label: string;
  value: string;
  isTotal?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={isTotal ? styles.summaryTotal : styles.summaryValue}>{value}</Text>
    </View>
  );
}

const p = {
  eyebrow: '#A89278',
  supporting: '#7A6958',
  summaryLabel: '#9A8878',
  summaryValue: '#5A4A3A',
  demoNoticeBg: '#EDE3D6',
  demoNoticeText: '#8A6A48',
  errorBg: '#F5E8E2',
  errorText: '#8B3A2A',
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
  backDisabled: {
    opacity: 0.4,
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
    marginBottom: 6,
  },
  supporting: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: p.supporting,
    marginBottom: 20,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 20,
  },

  summaryBlock: {
    gap: 12,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  summaryLabel: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.summaryLabel,
    flex: 1,
  },
  summaryValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.summaryValue,
    textAlign: 'right',
    flexShrink: 1,
  },
  summaryTotal: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    color: colors.inkDeep,
    textAlign: 'right',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  demoNotice: {
    backgroundColor: p.demoNoticeBg,
    borderRadius: 4,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  demoNoticeText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.demoNoticeText,
    lineHeight: 16,
  },

  errorBlock: {
    backgroundColor: p.errorBg,
    borderRadius: 4,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  errorText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.errorText,
    lineHeight: 17,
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
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: '#F3EDE2',
    letterSpacing: 0.02 * 13,
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  pressed: {
    opacity: 0.55,
  },
});
