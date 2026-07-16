import { MaskedPaymentMethod } from './types';

export const PAYMENT_AMOUNT = '£18,750';
export const PAYMENT_AMOUNT_NUMBER = 18750;
export const INVOICE_NUMBER = 'MRD-2026-1048';
export const PAYMENT_DESCRIPTION = 'Final journey balance';
export const PAYMENT_DUE_DISPLAY = 'Due 30 September';
export const JOURNEY_TITLE = 'Japan in Autumn';

export const SAVED_CARD: MaskedPaymentMethod = {
  brand: 'visa',
  last4: '4242',
  expiry: '09/28',
  label: 'Visa ending in 4242',
};

// Card number that triggers a deliberate payment decline for demo/error testing
export const DECLINE_CARD_NUMBER = '4000000000000002';

export const RECEIPT_NUMBER = 'MER-JPN-2026-003';
