export type ItineraryItemType =
  | 'transfer'
  | 'experience'
  | 'dining'
  | 'accommodation'
  | 'leisure'
  | 'other';

export type ItineraryItemStatus = 'confirmed' | 'updated' | 'pending' | 'reserved' | 'none';

export interface ItineraryItem {
  id: string;
  time: string | null;         // null for untimed items like leisure blocks
  type: ItineraryItemType;
  title: string;
  subtitle: string | null;
  detail: string | null;       // e.g. route "Aman Kyoto → Nanzen-ji" or pickup note
  urgency: string | null;      // e.g. "Leaves in 35 minutes"
  status: ItineraryItemStatus;
  isInteractive: boolean;
  bookingId: string | null;
}

export interface DayDetailData {
  id: string;
  date: string;                // ISO e.g. '2026-10-18'
  dateLabel: string;           // e.g. 'Thursday, 18 October'
  destination: string;         // e.g. 'Kyoto'
  isToday: boolean;
  intro: string;
  items: ItineraryItem[];
  prevDayId: string | null;
  nextDayId: string | null;
  prevDayLabel: string | null; // short e.g. '17 October'
  nextDayLabel: string | null;
}
