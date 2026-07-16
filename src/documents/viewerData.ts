// ─── MERIDIAN Document Viewer Content ────────────────────────────────────────
//
// Bundled in-app content for offline-capable documents.
// All data is fictional demo content — no real personal information.
//
// To add a new document: add an entry to VIEWER_DOCUMENTS keyed by documentId.
// To support remote documents in future: extend DocumentService to check a
// local file cache (expo-file-system) before falling back to this bundled data.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Section types ────────────────────────────────────────────────────────────

export type ViewerSection =
  | { type: 'divider' }
  | { type: 'section_header'; title: string }
  | { type: 'field'; label: string; value: string }
  | { type: 'field_row'; fields: Array<{ label: string; value: string }> }
  | { type: 'body'; text: string };

// ─── Document type ────────────────────────────────────────────────────────────

export type ViewerDocumentKind = 'travel_book' | 'flight' | 'rail' | 'stay' | 'invoice';

export interface ViewerDocument {
  id: string;
  kind: ViewerDocumentKind;
  typeLabel: string;        // e.g. 'TRAVEL BOOK', 'FLIGHT', 'RAIL', 'STAY'
  title: string;
  subtitle?: string;
  dateLabel?: string;
  reference?: string;
  sections: ViewerSection[];
  footerNote?: string;
}

// ─── Document content ─────────────────────────────────────────────────────────

const TRAVEL_BOOK_VIEWER: ViewerDocument = {
  id: 'doc-travel-book',
  kind: 'travel_book',
  typeLabel: 'TRAVEL BOOK',
  title: 'Japan in Autumn',
  subtitle: 'MERIDIAN · Prepared for Emily Williams',
  dateLabel: '14–25 OCTOBER 2026 · 12 NIGHTS',
  sections: [
    {
      type: 'field',
      label: 'YOUR CONCIERGE',
      value: 'Sofia Laurent',
    },
    {
      type: 'body',
      text: 'Sofia is your dedicated MERIDIAN concierge throughout this journey. She is available around the clock for any requests, adjustments or local knowledge.',
    },
    { type: 'divider' },
    { type: 'section_header', title: 'TOKYO · 14–17 October · 3 nights' },
    { type: 'field', label: 'PROPERTY', value: 'Aman Tokyo' },
    {
      type: 'body',
      text: 'Arrival day — private transfer from Narita Airport to Aman Tokyo. Three nights in the heart of the city, with time to move at your own pace.',
    },
    {
      type: 'field',
      label: '15 OCTOBER',
      value: 'Tsukiji fish market at dawn · Yanaka neighbourhood walk · Dinner at Narisawa',
    },
    {
      type: 'field',
      label: '16 OCTOBER',
      value: 'Tokyo National Museum · Private gallery visit · Shinjuku evening at leisure',
    },
    {
      type: 'field',
      label: '17 OCTOBER',
      value: 'Nozomi 215 Shinkansen · Departs Tokyo 09:03 · Arrives Kyoto 11:14',
    },
    { type: 'divider' },
    { type: 'section_header', title: 'KYOTO · 17–22 October · 5 nights' },
    { type: 'field', label: 'PROPERTY', value: 'Aman Kyoto' },
    {
      type: 'body',
      text: 'Five nights in Kyoto, based at Aman Kyoto in the forested northern hills. This is the heart of the journey — temple mornings, craft studios, and seasonal kaiseki evenings.',
    },
    {
      type: 'field',
      label: '18 OCTOBER',
      value: 'Nanzen-ji before opening hours · Private ceramics studio, Higashiyama · Dinner at Kikunoi',
    },
    {
      type: 'field',
      label: '19 OCTOBER',
      value: 'Arashiyama bamboo forest · Private tea gathering · Evening at leisure',
    },
    {
      type: 'field',
      label: '20 OCTOBER',
      value: "Philosopher's Path walk · Seasonal kaiseki dinner",
    },
    {
      type: 'field',
      label: '21 OCTOBER',
      value: 'Guided forest walk with property naturalist · Kinkaku-ji Golden Pavilion · Morning at leisure',
    },
    {
      type: 'field',
      label: '22 OCTOBER',
      value: 'Private transfer to Hakone · Arrival at Gōra Kadan',
    },
    { type: 'divider' },
    { type: 'section_header', title: 'HAKONE · 22–25 October · 3 nights' },
    { type: 'field', label: 'PROPERTY', value: 'Gōra Kadan' },
    {
      type: 'body',
      text: 'Three nights in Hakone, with views of Mount Fuji on clear mornings. Gōra Kadan is a traditional ryokan with private onsen and a celebrated kaiseki kitchen.',
    },
    {
      type: 'field',
      label: '23 OCTOBER',
      value: 'Mount Fuji views from the terrace · Private onsen access · Forest afternoon',
    },
    {
      type: 'field',
      label: '24 OCTOBER',
      value: 'Forest bathing session · Traditional ryokan evening · Full kaiseki dinner',
    },
    {
      type: 'field',
      label: '25 OCTOBER',
      value: 'Return transfer to Narita Airport · Departure',
    },
    { type: 'divider' },
    { type: 'section_header', title: 'IMPORTANT INFORMATION' },
    {
      type: 'field',
      label: 'CURRENCY',
      value: 'Japanese Yen (JPY). Your MERIDIAN account will handle pre-arranged expenses. Please carry local cash for personal purchases.',
    },
    {
      type: 'field',
      label: 'LOCAL SIM',
      value: 'A Japan SIM card will be waiting at Aman Tokyo on arrival.',
    },
    {
      type: 'field',
      label: 'WEATHER',
      value: 'October is autumn in Japan. Expect mild temperatures (12–20°C). Light layers recommended. The forest walk at Aman Kyoto may be damp.',
    },
  ],
  footerNote: 'Prepared 14 October 2026 · Version 1.2 · MERIDIAN',
};

const FLIGHT_VIEWER: ViewerDocument = {
  id: 'doc-flight-itinerary',
  kind: 'flight',
  typeLabel: 'FLIGHT',
  title: 'Flight itinerary',
  subtitle: 'Japan Airlines',
  reference: 'MERIDIAN ref: MR-JPN-2610-JL',
  sections: [
    { type: 'section_header', title: 'OUTBOUND · SATURDAY, 14 OCTOBER 2026' },
    { type: 'field_row', fields: [{ label: 'FLIGHT', value: 'JL402' }, { label: 'CABIN', value: 'Business' }] },
    { type: 'field_row', fields: [{ label: 'DEPARTS', value: '11:30 LHR' }, { label: 'ARRIVES', value: '07:35 +1 NRT' }] },
    { type: 'field', label: 'ROUTE', value: 'London Heathrow (LHR) → Tokyo Narita (NRT)' },
    { type: 'field', label: 'DURATION', value: '11h 05m' },
    { type: 'field', label: 'SEAT', value: '12A (Window)' },
    { type: 'field', label: 'BAGGAGE', value: '2 × 23 kg checked · 1 × 12 kg cabin' },
    { type: 'divider' },
    { type: 'section_header', title: 'RETURN · SUNDAY, 25 OCTOBER 2026' },
    { type: 'field_row', fields: [{ label: 'FLIGHT', value: 'JL401' }, { label: 'CABIN', value: 'Business' }] },
    { type: 'field_row', fields: [{ label: 'DEPARTS', value: '10:30 NRT' }, { label: 'ARRIVES', value: '15:45 LHR' }] },
    { type: 'field', label: 'ROUTE', value: 'Tokyo Narita (NRT) → London Heathrow (LHR)' },
    { type: 'field', label: 'DURATION', value: '13h 15m' },
    { type: 'field', label: 'SEAT', value: '12A (Window)' },
    { type: 'field', label: 'BAGGAGE', value: '2 × 23 kg checked · 1 × 12 kg cabin' },
    { type: 'divider' },
    { type: 'section_header', title: 'PASSENGER' },
    { type: 'field', label: 'NAME', value: 'Emily Williams' },
    { type: 'field', label: 'FREQUENT FLYER', value: 'JL-EW2026' },
  ],
  footerNote: 'Issued 2 October 2026 · Japan Airlines · japan-air.com',
};

const SHINKANSEN_VIEWER: ViewerDocument = {
  id: 'doc-shinkansen',
  kind: 'rail',
  typeLabel: 'RAIL',
  title: 'Nozomi 215',
  subtitle: 'Tōkaidō Shinkansen · Reserved Seat',
  dateLabel: 'SATURDAY, 17 OCTOBER 2026',
  reference: 'MERIDIAN ref: MR-JPN-2610-SHN',
  sections: [
    {
      type: 'field_row',
      fields: [
        { label: 'DEPARTS', value: '09:03' },
        { label: 'ARRIVES', value: '11:14' },
        { label: 'DURATION', value: '2h 11m' },
      ],
    },
    { type: 'field', label: 'ROUTE', value: 'Tokyo Station → Kyoto Station' },
    { type: 'divider' },
    {
      type: 'field_row',
      fields: [
        { label: 'CAR', value: '8' },
        { label: 'SEAT', value: '6A' },
        { label: 'CLASS', value: 'Ordinary' },
      ],
    },
    { type: 'field', label: 'SMOKING', value: 'Non-smoking car' },
    { type: 'divider' },
    { type: 'field', label: 'PASSENGER', value: 'Emily Williams' },
    { type: 'field', label: 'VALIDITY', value: 'Day of travel only — 17 October 2026' },
    { type: 'divider' },
    {
      type: 'body',
      text: 'Please be on the platform at least 5 minutes before departure. The Nozomi stops at Tokyo, Shin-Yokohama, Nagoya, Kyoto and Osaka. Board car 8 from the car 8 marker on the platform.',
    },
  ],
  footerNote: 'JR Central · jrcentral.co.jp · Valid for date shown only',
};

const AMAN_KYOTO_VIEWER: ViewerDocument = {
  id: 'doc-aman-kyoto',
  kind: 'stay',
  typeLabel: 'STAY',
  title: 'Aman Kyoto',
  subtitle: 'Hotel confirmation',
  reference: 'Confirmation: AK-2026-10-EW',
  sections: [
    { type: 'field', label: 'STATUS', value: 'Confirmed' },
    { type: 'divider' },
    { type: 'section_header', title: 'PROPERTY' },
    { type: 'field', label: 'NAME', value: 'Aman Kyoto' },
    {
      type: 'field',
      label: 'ADDRESS',
      value: 'Aman-1 Okitayama Washimine-cho, Kita-ku\nKyoto 603-8457, Japan',
    },
    { type: 'divider' },
    { type: 'section_header', title: 'STAY DETAILS' },
    { type: 'field', label: 'GUEST', value: 'Emily Williams' },
    {
      type: 'field_row',
      fields: [
        { label: 'CHECK-IN', value: '17 Oct 2026' },
        { label: 'CHECK-OUT', value: '22 Oct 2026' },
        { label: 'NIGHTS', value: '5' },
      ],
    },
    { type: 'field', label: 'ROOM CATEGORY', value: 'Forest Terrace' },
    { type: 'divider' },
    { type: 'section_header', title: 'ARRIVAL' },
    {
      type: 'field',
      label: 'TRANSFER',
      value: 'Private transfer from Kyoto Station, departing station at 11:30. Your driver will be waiting in the arrivals area with a MERIDIAN card.',
    },
    {
      type: 'field',
      label: 'CHECK-IN TIME',
      value: 'From 15:00. Early check-in subject to availability — Sofia will confirm the morning of your arrival.',
    },
    { type: 'divider' },
    {
      type: 'body',
      text: 'All expenses pre-arranged through MERIDIAN have been settled. Incidentals will be charged to your card on file. If you have any questions on arrival, contact Sofia directly.',
    },
  ],
  footerNote: 'Issued 2 October 2026 · aman.com · MERIDIAN arrangement',
};

const INVOICE_VIEWER: ViewerDocument = {
  id: 'doc-invoice',
  kind: 'invoice',
  typeLabel: 'INVOICE',
  title: 'Invoice MRD-2026-1048',
  subtitle: 'Japan in Autumn · Final balance',
  reference: 'MRD-2026-1048',
  sections: [
    { type: 'section_header', title: 'Bill to' },
    { type: 'field', label: 'CLIENT', value: 'Emily Williams' },
    { type: 'field', label: 'JOURNEY', value: 'Japan in Autumn' },
    { type: 'field', label: 'DATES', value: '14–25 October 2026' },
    { type: 'divider' },
    { type: 'section_header', title: 'Journey balance' },
    {
      type: 'field_row',
      fields: [
        { label: 'INVOICE NUMBER', value: 'MRD-2026-1048' },
        { label: 'INVOICE DATE', value: '1 September 2026' },
      ],
    },
    { type: 'field', label: 'DESCRIPTION', value: 'Final journey balance — Japan in Autumn, 14–25 October 2026' },
    {
      type: 'field_row',
      fields: [
        { label: 'SUBTOTAL', value: '£18,750.00' },
        { label: 'VAT', value: '£0.00' },
      ],
    },
    { type: 'field', label: 'TOTAL DUE', value: '£18,750.00' },
    { type: 'field', label: 'DUE DATE', value: '30 September 2026' },
    { type: 'divider' },
    { type: 'section_header', title: 'Payment details' },
    { type: 'field', label: 'BANK', value: 'Barclays Private Bank' },
    { type: 'field', label: 'ACCOUNT NAME', value: 'Meridian Private Journeys Ltd' },
    { type: 'field', label: 'SORT CODE', value: '20-00-00' },
    { type: 'field', label: 'ACCOUNT NUMBER', value: '12345678' },
    { type: 'field', label: 'REFERENCE', value: 'MRD-2026-1048' },
    { type: 'divider' },
    {
      type: 'body',
      text: 'Payment by bank transfer or credit card. For card payment, please contact your concierge Sofia Laurent directly. This invoice supersedes all previous estimates.',
    },
  ],
  footerNote: 'Meridian Private Journeys Ltd · Registered in England & Wales · VAT: GB 123 456 789',
};

// ─── Index ────────────────────────────────────────────────────────────────────

export const VIEWER_DOCUMENTS: Record<string, ViewerDocument> = {
  [TRAVEL_BOOK_VIEWER.id]:    TRAVEL_BOOK_VIEWER,
  [FLIGHT_VIEWER.id]:         FLIGHT_VIEWER,
  [SHINKANSEN_VIEWER.id]:     SHINKANSEN_VIEWER,
  [AMAN_KYOTO_VIEWER.id]:     AMAN_KYOTO_VIEWER,
  [INVOICE_VIEWER.id]:        INVOICE_VIEWER,
};
