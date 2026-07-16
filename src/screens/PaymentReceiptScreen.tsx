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
import { PersistedPaymentState } from '../payment/types';
import {
  PAYMENT_AMOUNT,
  INVOICE_NUMBER,
  PAYMENT_DESCRIPTION,
  JOURNEY_TITLE,
} from '../payment/demoData';
import { formatPaidDate } from '../payment/paymentService';

interface PaymentReceiptScreenProps {
  paymentState: PersistedPaymentState;
  onBack: () => void;
}

export function PaymentReceiptScreen({ paymentState, onBack }: PaymentReceiptScreenProps) {
  const insets = useSafeAreaInsets();

  const paidDateDisplay = paymentState.paidAt
    ? formatPaidDate(paymentState.paidAt)
    : '—';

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
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <View style={styles.headerDivider} />

      {/* ── Receipt card ──────────────────────────────── */}
      <View style={styles.receiptCard}>
        {/* ── Letterhead ──────────────────────────────── */}
        <View style={styles.letterhead}>
          <Text style={styles.brandName}>MERIDIAN</Text>
          <Text style={styles.brandTagline}>Private journeys</Text>
        </View>

        <View style={styles.letterheadDivider} />

        <Text style={styles.receiptTitle}>Payment Receipt</Text>

        <View style={styles.receiptMeta}>
          {paymentState.receiptNumber && (
            <Text style={styles.receiptNumber}>{paymentState.receiptNumber}</Text>
          )}
          <Text style={styles.receiptDate}>{paidDateDisplay}</Text>
        </View>

        <View style={styles.sectionDivider} />

        {/* ── Details ─────────────────────────────────── */}
        <Text style={styles.sectionLabel}>JOURNEY</Text>
        <ReceiptRow label="Journey" value={JOURNEY_TITLE} />
        <ReceiptRow label="Invoice reference" value={INVOICE_NUMBER} />
        <ReceiptRow label="Description" value={PAYMENT_DESCRIPTION} />

        <View style={styles.sectionDivider} />

        {/* ── Payment ─────────────────────────────────── */}
        <Text style={styles.sectionLabel}>PAYMENT</Text>
        <ReceiptRow label="Date" value={paidDateDisplay} />
        {paymentState.method && (
          <ReceiptRow label="Method" value={paymentState.method.label} />
        )}
        <ReceiptRow label="Status" value="Paid" isStatus />

        <View style={styles.sectionDivider} />

        {/* ── Total ───────────────────────────────────── */}
        <View style={styles.totalBlock}>
          <Text style={styles.totalLabel}>Amount paid</Text>
          <Text style={styles.totalAmount}>{PAYMENT_AMOUNT}</Text>
        </View>

        <View style={styles.sectionDivider} />

        <Text style={styles.footerNote}>
          Thank you for travelling with Meridian. For any queries regarding this payment,
          please contact your concierge Sofia Laurent.
        </Text>
      </View>
    </ScrollView>
  );
}

// ─── Receipt row ──────────────────────────────────────────────────────────────

function ReceiptRow({
  label,
  value,
  isStatus = false,
}: {
  label: string;
  value: string;
  isStatus?: boolean;
}) {
  return (
    <View style={styles.receiptRow}>
      <Text style={styles.rowLabel}>{label}</Text>
      {isStatus ? (
        <View style={styles.paidBadge}>
          <Text style={styles.paidBadgeText}>PAID</Text>
        </View>
      ) : (
        <Text style={styles.rowValue}>{value}</Text>
      )}
    </View>
  );
}

const p = {
  cardBg: '#EDE7DB',
  cardBorder: '#D9CEBC',
  brand: '#A89278',
  tagline: '#B8A99A',
  receiptTitle: '#2A1E14',
  receiptNumber: '#9A8878',
  receiptDate: '#9A8878',
  sectionLabel: '#A89278',
  rowLabel: '#9A8878',
  rowValue: '#5A4A3A',
  footerNote: '#9A8878',
  paidBadgeBg: '#D4EAD6',
  paidBadgeText: '#3A6E42',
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

  receiptCard: {
    backgroundColor: p.cardBg,
    borderWidth: 1,
    borderColor: p.cardBorder,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },

  letterhead: {
    marginBottom: 16,
  },
  brandName: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.18 * 13,
    color: p.brand,
  },
  brandTagline: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.tagline,
    letterSpacing: 0.05 * 10,
    marginTop: 2,
  },
  letterheadDivider: {
    height: 1,
    backgroundColor: p.cardBorder,
    marginBottom: 16,
  },

  receiptTitle: {
    fontFamily: fontFamilies.serif,
    fontSize: 22,
    lineHeight: 26,
    color: p.receiptTitle,
    marginBottom: 8,
  },
  receiptMeta: {
    marginBottom: 4,
  },
  receiptNumber: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.receiptNumber,
    marginBottom: 2,
  },
  receiptDate: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.receiptDate,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: p.cardBorder,
    marginVertical: 14,
  },

  sectionLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.sectionLabel,
    marginBottom: 10,
  },

  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  rowLabel: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.rowLabel,
    flex: 1,
  },
  rowValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '400',
    color: p.rowValue,
    textAlign: 'right',
    flexShrink: 1,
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

  totalBlock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
  },
  totalLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink,
  },
  totalAmount: {
    fontFamily: fontFamilies.serif,
    fontSize: 24,
    color: colors.inkDeep,
  },

  footerNote: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.footerNote,
    lineHeight: 15,
  },

  pressed: {
    opacity: 0.55,
  },
});
