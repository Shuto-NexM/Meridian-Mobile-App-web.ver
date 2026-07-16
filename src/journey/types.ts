// Journey data types.
// Structured to support future backend integration.

export type DestinationStatus = 'completed' | 'current' | 'upcoming';

export type DayStatus = 'completed' | 'today' | 'current' | 'upcoming';

export interface JourneyDay {
  id: string;
  date: string;         // ISO date string e.g. '2026-10-14', for future date calculations
  dateLabel: string;    // Display label e.g. '14 OCT'
  summary: string;      // Glanceable itinerary summary
  status: DayStatus;
  destinationId: string;
}

export interface JourneyDestination {
  id: string;
  name: string;
  dateRange: string;    // Display e.g. '14–17 Oct'
  nights: number;
  status: DestinationStatus;
  days: JourneyDay[];
}

export interface JourneyData {
  id: string;
  title: string;
  dateRange: string;            // Display e.g. '14–25 October 2026'
  nights: number;
  destinations: JourneyDestination[];
  currentDestinationId: string;
  currentDayOfDestination: number;
  totalDaysInDestination: number;
  currentDayLabel: string;      // e.g. '18 October'
  nowInContext: string;         // e.g. '17–22 October · 5 nights · Day 3 of 6'
}
