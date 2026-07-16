// Home screen state types.
// The active state is later derived from real journey data;
// for now it is supplied from demo data.

export type HomeStateKey = 'pre_trip' | 'travelling';
// Reserved for future states: 'post_trip' | 'no_active_journey'

export interface HomeBase {
  state: HomeStateKey;
  travellerName: string;
  travellerInitials: string;
  greetingTime: string;
}

// ─── Pre-trip ────────────────────────────────────────────────────────────────

export interface PreTripData extends HomeBase {
  state: 'pre_trip';
  journeyEyebrow: string;
  journeyTitle: string;
  journeyDates: string;
  journeyDestinations: string;
  daysUntilDeparture: string;
  journeyImageUri: string;
  payment: {
    description: string;
    amount: string;
    due: string;
  };
  concierge: {
    name: string;
    initials: string;
    role: string;
    timestamp: string;
    message: string;
  };
  documentsReady: boolean;
}

// ─── Travelling ───────────────────────────────────────────────────────────────

export interface NextBooking {
  time: string;
  title: string;
  urgency: string;
  pickup: string;
}

export interface ItineraryItem {
  time: string;
  title: string;
  subtitle?: string;
  badge?: string;
}

export interface TravellingData extends HomeBase {
  state: 'travelling';
  contextImageUri: string;
  currentCity: string;
  weather: string;
  date: string;
  nextBooking: NextBooking;
  todayItems: ItineraryItem[];
  concierge: {
    name: string;
    initials: string;
    role: string;
    availability: string;
  };
}

export type HomeData = PreTripData | TravellingData;
