import { PreTripData, TravellingData, HomeData } from './types';

export const PRE_TRIP_DATA: PreTripData = {
  state: 'pre_trip',
  travellerName: 'Emily',
  travellerInitials: 'EW',
  greetingTime: 'Good morning',
  journeyEyebrow: '日本 · AUTUMN 2026',
  journeyTitle: 'Japan in Autumn',
  journeyDates: '14–25 October 2026',
  journeyDestinations: 'Tokyo · Kyoto · Hakone',
  daysUntilDeparture: '12 days until departure',
  journeyImageUri: 'https://meridian-website-ivory.vercel.app/images/Home/HP-FEAT-01.png',
  payment: {
    description: 'Final journey balance due',
    amount: '£18,750',
    due: 'Due 30 September',
  },
  concierge: {
    name: 'Sofia Laurent',
    initials: 'SL',
    role: 'Your private concierge',
    timestamp: '2 hours ago',
    message:
      '"I\'ve updated your final afternoon in Kyoto and added the private ceramics visit we discussed."',
  },
  documentsReady: true,
};

export const TRAVELLING_DATA: TravellingData = {
  state: 'travelling',
  travellerName: 'Emily',
  travellerInitials: 'EW',
  greetingTime: 'Good morning',
  contextImageUri:
    'https://meridian-website-ivory.vercel.app/images/Journey%20detail%20template/JD-TL-02.png',
  currentCity: 'Kyoto',
  weather: '18° · Light rain',
  date: 'Sunday, 18 October',
  nextBooking: {
    time: '6:30 AM',
    title: 'Private transfer to Nanzen-ji',
    urgency: 'Leaves in 35 minutes',
    pickup: 'Pickup: Aman Kyoto main entrance',
  },
  todayItems: [
    {
      time: '07:00',
      title: 'Nanzen-ji before opening',
      subtitle: 'Private access · Temple grounds',
    },
    {
      time: '10:30',
      title: 'Breakfast at Aman Kyoto',
    },
    {
      time: '14:00',
      title: 'Private ceramics studio visit',
      subtitle: 'Higashiyama · Confirmed',
    },
    {
      time: '19:30',
      title: 'Dinner at Kikunoi',
      subtitle: 'Private dining room · Confirmed',
      badge: 'Updated',
    },
  ],
  concierge: {
    name: 'Sofia Laurent',
    initials: 'SL',
    role: 'Your private concierge',
    availability: 'Available now',
  },
};

// Switch this export to TRAVELLING_DATA to view the Travelling state.
// In production this will be derived from real journey status data.
export const ACTIVE_HOME_DATA: HomeData = PRE_TRIP_DATA;
