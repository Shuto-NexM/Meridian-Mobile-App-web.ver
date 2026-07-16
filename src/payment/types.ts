export type PaymentStatus = 'outstanding' | 'paid';

export interface MaskedPaymentMethod {
  brand: 'visa' | 'mastercard';
  last4: string;
  expiry: string;
  label: string;
}

export interface PersistedPaymentState {
  status: PaymentStatus;
  method: MaskedPaymentMethod | null;
  paidAt: string | null;
  receiptNumber: string | null;
}
