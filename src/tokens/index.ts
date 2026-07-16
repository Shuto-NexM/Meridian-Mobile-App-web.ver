// MERIDIAN Mobile Design Tokens
// Derived from the approved MERIDIAN visual system

export const colors = {
  // Backgrounds
  screenBg: '#F3EDE2',
  navBg: '#EDE7DB',

  // Text
  ink: '#1D1410',
  inkDeep: '#2A1E14',
  inkMid: '#5A4A3A',
  inkMuted: '#7A6958',
  inkLight: '#8A7462',
  inkFaint: '#A08A78',

  // Accent / gold
  gold: '#A8895C',
  goldLight: '#A89278',

  // Divider
  divider: '#E2D5C3',

  // Avatar / placeholder fills
  avatarBg: '#D4C9B6',
  avatarText: '#4A3A2A',
} as const;

export const fontFamilies = {
  sans: 'DMSans_400Regular',
  sansLight: 'DMSans_300Light',
  sansMedium: 'DMSans_500Medium',
  serif: 'CormorantGaramond_400Regular',
  serifLight: 'CormorantGaramond_300Light',
  serifItalic: 'CormorantGaramond_400Regular_Italic',
  serifLightItalic: 'CormorantGaramond_300Light_Italic',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 22,
  xl: 32,
  xxl: 48,
  pageTop: 64,
} as const;

export const type = {
  // Eyebrow / label: 10px uppercase tracked
  eyebrow: {
    fontSize: 10,
    fontWeight: '400' as const,
    letterSpacing: 0.1 * 10, // em → pts approx
    textTransform: 'uppercase' as const,
  },
  // Serif greeting name
  greetingName: {
    fontSize: 28,
    lineHeight: 28,
  },
  // Journey title
  journeyTitle: {
    fontSize: 30,
    lineHeight: 32,
  },
  // Journey dates / metadata
  meta: {
    fontSize: 11,
    fontWeight: '400' as const,
  },
  // Muted small metadata
  metaFaint: {
    fontSize: 11,
    fontWeight: '300' as const,
    letterSpacing: 0.06 * 11,
  },
  // Action link
  actionLink: {
    fontSize: 11,
    letterSpacing: 0.02 * 11,
  },
  // Section label
  sectionLabel: {
    fontSize: 9,
    fontWeight: '500' as const,
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase' as const,
  },
  // Payment amount
  paymentAmount: {
    fontSize: 18,
    lineHeight: 18,
  },
  // Concierge quote
  quote: {
    fontSize: 14.5,
    lineHeight: 22,
  },
  // Nav label
  navLabel: {
    fontSize: 9.5,
    letterSpacing: 0.025 * 9.5,
  },
} as const;

export const motion = {
  press: 150,
} as const;
