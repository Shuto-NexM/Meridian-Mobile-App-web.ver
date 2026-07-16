export type BookingType =
  | 'transfer'
  | 'accommodation'
  | 'flight'
  | 'rail'
  | 'dining'
  | 'experience'
  | 'wellness';

export type BookingStatus = 'confirmed' | 'pending' | 'updated' | 'cancelled';

export interface BookingDriver {
  name: string;
  role: string;
  initials: string;
}

export interface BookingCalendarData {
  title: string;
  startISO: string;   // local datetime e.g. '2026-10-18T06:30:00'
  endISO: string;
  timezone: string;   // IANA e.g. 'Asia/Tokyo'
  location: string;
  notes: string;
}

export interface BookingData {
  id: string;
  journeyId: string;
  dayId: string | null;
  type: BookingType;
  title: string;
  dateLabel: string;            // display e.g. 'Sunday, 18 October'
  timeLabel: string;            // display e.g. '6:30 AM'
  status: BookingStatus;
  isNext: boolean;
  urgency: string | null;       // e.g. 'Leaves in 35 minutes'

  // ── Transfer-specific ──────────────────────────────────────────────────────
  pickupName: string | null;
  pickupDetail: string | null;
  pickupTime: string | null;
  estimatedDuration: string | null;
  destinationName: string | null;
  destinationDetail: string | null;

  // ── Meeting, instructions, maps ───────────────────────────────────────────
  meetingPoint: string | null;
  instructions: string | null;
  mapsQuery: string | null;     // search string for native maps

  // ── Personnel & vehicle (transfer) ────────────────────────────────────────
  driver: BookingDriver | null;
  vehicle: string | null;

  // ── Editorial (shared) ────────────────────────────────────────────────────
  practicalNote: string | null;

  // ── Sofia / Messages ──────────────────────────────────────────────────────
  sofiaContext: string;

  // ── Calendar ──────────────────────────────────────────────────────────────
  calendar: BookingCalendarData;

  // ── Extended fields for non-transfer types (all optional) ─────────────────

  // Shared: duration display
  duration?: string | null;

  // Rail
  railDepartureStation?: string | null;
  railArrivalStation?: string | null;
  railArrivalTime?: string | null;   // display e.g. '11:14 AM'
  railService?: string | null;       // e.g. 'Nozomi 215'
  railCar?: string | null;
  railSeat?: string | null;
  railPassenger?: string | null;

  // Dining
  restaurantAddress?: string | null;
  reservationNotes?: string | null;
  dressGuidance?: string | null;

  // Experience / Wellness
  guide?: string | null;            // guide or practitioner description
  included?: string | null;         // what is included

  // Accommodation
  checkInDate?: string | null;      // display e.g. 'Wednesday, 14 October'
  checkOutDate?: string | null;
  nights?: number | null;
  roomType?: string | null;
  arrivalNotes?: string | null;

  // Document link — rail → ticket, accommodation → confirmation
  relatedDocumentId?: string | null;
}
