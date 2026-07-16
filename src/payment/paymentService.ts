import { MaskedPaymentMethod, PersistedPaymentState } from './types';
import { DECLINE_CARD_NUMBER, RECEIPT_NUMBER } from './demoData';

export function getDefaultPaymentState(): PersistedPaymentState {
  return { status: 'outstanding', method: null, paidAt: null, receiptNumber: null };
}

export interface PaymentResult {
  success: boolean;
  error?: string;
  receiptNumber?: string;
  paidAt?: string;
}

export async function submitDemoPayment(
  rawCardNumber: string,
  _method: MaskedPaymentMethod,
): Promise<PaymentResult> {
  // Simulate network latency
  await new Promise<void>((resolve) => setTimeout(resolve, 1600));

  const cleaned = rawCardNumber.replace(/\s/g, '');
  if (cleaned === DECLINE_CARD_NUMBER) {
    return {
      success: false,
      error: 'Payment could not be completed. Please try another card.',
    };
  }

  return {
    success: true,
    receiptNumber: RECEIPT_NUMBER,
    paidAt: new Date().toISOString(),
  };
}

export function formatPaidDate(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
