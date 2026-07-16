import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies, spacing } from '../tokens';
import { MaskedPaymentMethod } from '../payment/types';
import { SAVED_CARD, DECLINE_CARD_NUMBER } from '../payment/demoData';
import { submitDemoPayment } from '../payment/paymentService';

export type PaymentMethodSelection =
  | { type: 'saved' }
  | { type: 'new'; last4: string; cardNumber: string };

interface PaymentMethodScreenProps {
  onBack: () => void;
  onContinue: (method: MaskedPaymentMethod, rawCardNumber: string) => void;
}

type Selection = 'saved' | 'new';

export function PaymentMethodScreen({ onBack, onContinue }: PaymentMethodScreenProps) {
  const insets = useSafeAreaInsets();
  const [selection, setSelection] = useState<Selection>('saved');

  // New card fields
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  function formatCardNumber(raw: string): string {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  }

  function formatExpiry(raw: string): string {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function handleContinue() {
    setFieldError(null);

    if (selection === 'saved') {
      onContinue(SAVED_CARD, '');
      return;
    }

    // Validate new card fields
    const cleanNumber = cardNumber.replace(/\s/g, '');
    if (!cardholderName.trim()) {
      setFieldError('Please enter the cardholder name.');
      return;
    }
    if (cleanNumber.length < 16) {
      setFieldError('Please enter a valid 16-digit card number.');
      return;
    }
    if (expiry.length < 5) {
      setFieldError('Please enter a valid expiry date (MM/YY).');
      return;
    }
    if (cvv.length < 3) {
      setFieldError('Please enter a valid CVV.');
      return;
    }

    const last4 = cleanNumber.slice(-4);
    const method: MaskedPaymentMethod = {
      brand: 'visa',
      last4,
      expiry,
      label: `Card ending in ${last4}`,
    };
    onContinue(method, cleanNumber);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 24) + 16 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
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

      {/* ── Header ────────────────────────────────────── */}
      <Text style={styles.eyebrow}>PAYMENT</Text>
      <Text style={styles.title}>Payment method</Text>
      <Text style={styles.supporting}>Select how you'd like to pay.</Text>

      <View style={styles.divider} />

      {/* ── Demo notice ───────────────────────────────── */}
      <View style={styles.demoNotice}>
        <Text style={styles.demoNoticeText}>
          Demo · Your card will not be charged.
        </Text>
      </View>

      {/* ── Saved card option ─────────────────────────── */}
      <Pressable
        onPress={() => setSelection('saved')}
        accessibilityRole="radio"
        accessibilityState={{ checked: selection === 'saved' }}
        accessibilityLabel={`Saved card: ${SAVED_CARD.label}, expires ${SAVED_CARD.expiry}`}
        style={({ pressed }) => [
          styles.optionRow,
          selection === 'saved' && styles.optionRowSelected,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.radioOuter}>
          {selection === 'saved' && <View style={styles.radioInner} />}
        </View>
        <View style={styles.optionText}>
          <Text style={styles.optionLabel}>{SAVED_CARD.label}</Text>
          <Text style={styles.optionMeta}>Expires {SAVED_CARD.expiry}</Text>
        </View>
      </Pressable>

      <View style={styles.rowDivider} />

      {/* ── New card option ───────────────────────────── */}
      <Pressable
        onPress={() => setSelection('new')}
        accessibilityRole="radio"
        accessibilityState={{ checked: selection === 'new' }}
        accessibilityLabel="Use another card"
        style={({ pressed }) => [
          styles.optionRow,
          selection === 'new' && styles.optionRowSelected,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.radioOuter}>
          {selection === 'new' && <View style={styles.radioInner} />}
        </View>
        <Text style={styles.optionLabel}>Use another card</Text>
      </Pressable>

      {/* ── New card form ─────────────────────────────── */}
      {selection === 'new' && (
        <View style={styles.cardForm}>
          <FormField
            label="Cardholder name"
            value={cardholderName}
            onChangeText={setCardholderName}
            placeholder="Emily Williams"
            autoCapitalize="words"
            autoComplete="name"
          />
          <FormField
            label="Card number"
            value={cardNumber}
            onChangeText={(t) => setCardNumber(formatCardNumber(t))}
            placeholder="1234 5678 9012 3456"
            keyboardType="numeric"
            autoComplete="cc-number"
          />
          <View style={styles.formRow}>
            <View style={styles.formHalf}>
              <FormField
                label="Expiry"
                value={expiry}
                onChangeText={(t) => setExpiry(formatExpiry(t))}
                placeholder="MM/YY"
                keyboardType="numeric"
                autoComplete="cc-exp"
              />
            </View>
            <View style={styles.formHalf}>
              <FormField
                label="CVV"
                value={cvv}
                onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 4))}
                placeholder="123"
                keyboardType="numeric"
                secureTextEntry
                autoComplete="cc-csc"
              />
            </View>
          </View>
        </View>
      )}

      {fieldError && (
        <Text style={styles.errorText}>{fieldError}</Text>
      )}

      <View style={[styles.divider, { marginTop: 8 }]} />

      {/* ── CTA ───────────────────────────────────────── */}
      <Pressable
        onPress={handleContinue}
        accessibilityRole="button"
        accessibilityLabel="Continue to review"
        style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
      >
        <Text style={styles.primaryButtonText}>Continue →</Text>
      </Pressable>
    </ScrollView>
  );
}

// ─── Form field ──────────────────────────────────────────────────────────────

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  autoCapitalize?: 'none' | 'words' | 'sentences';
  autoComplete?: string;
  secureTextEntry?: boolean;
}

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete,
  secureTextEntry = false,
}: FormFieldProps) {
  return (
    <View style={styles.formField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={p.placeholder}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete as any}
        secureTextEntry={secureTextEntry}
        style={styles.fieldInput}
        autoCorrect={false}
      />
    </View>
  );
}

const p = {
  eyebrow: '#A89278',
  supporting: '#7A6958',
  demoNoticeBg: '#EDE3D6',
  demoNoticeText: '#8A6A48',
  radioOuter: '#C9BDB0',
  radioInner: colors.gold,
  optionMeta: '#9A8878',
  rowDivider: '#EAE0D4',
  cardFormBg: '#EDE7DB',
  fieldLabel: '#9A8878',
  placeholder: '#C9BDB0',
  fieldBorder: '#D4C9B6',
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

  demoNotice: {
    backgroundColor: p.demoNoticeBg,
    borderRadius: 4,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  demoNoticeText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.demoNoticeText,
    lineHeight: 16,
  },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  optionRowSelected: {
    // no extra visual; radio state is shown by the radio indicator
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: p.radioOuter,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: p.radioInner,
  },
  optionText: {
    gap: 2,
  },
  optionLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
  },
  optionMeta: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.optionMeta,
  },
  rowDivider: {
    height: 1,
    backgroundColor: p.rowDivider,
  },

  // Card form
  cardForm: {
    backgroundColor: p.cardFormBg,
    padding: 16,
    marginTop: 4,
    gap: 14,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formHalf: {
    flex: 1,
  },
  formField: {
    gap: 5,
  },
  fieldLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.1 * 9,
    textTransform: 'uppercase',
    color: p.fieldLabel,
  },
  fieldInput: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: p.fieldBorder,
    paddingVertical: 6,
    paddingHorizontal: 0,
  },

  errorText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.errorText,
    marginTop: 8,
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

  pressed: {
    opacity: 0.55,
  },
});
