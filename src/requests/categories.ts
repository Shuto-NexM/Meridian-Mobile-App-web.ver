import { RequestCategory } from './types';

export const CATEGORIES: RequestCategory[] = [
  {
    id: 'dining',
    label: 'Dining',
    description: 'A reservation, recommendation or special arrangement',
    composerHeading: 'What would you like us to arrange?',
    composerPlaceholder: 'Tell Sofia what you have in mind...',
  },
  {
    id: 'transport',
    label: 'Transport',
    description: 'A car, transfer or change to your transport',
    composerHeading: 'What would you like us to arrange?',
    composerPlaceholder: 'Tell Sofia what you need...',
  },
  {
    id: 'change_plans',
    label: 'Change my plans',
    description: 'Adjust something in your current journey',
    composerHeading: 'What would you like to change?',
    composerPlaceholder: "Describe what you'd like to adjust...",
  },
  {
    id: 'something_i_need',
    label: 'Something I need',
    description: 'Anything that would make your stay easier',
    composerHeading: 'Tell Sofia what you need.',
    composerPlaceholder: 'What can we arrange for you...',
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Anything else you would like Sofia to help with',
    composerHeading: 'How can Sofia help?',
    composerPlaceholder: 'Tell Sofia what you have in mind...',
  },
];
