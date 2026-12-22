export const OPTION_COLORS = [
  '#2B4EFF', // Cobalt Indigo
  '#0D9488', // Deep Teal
  '#E05A47', // Warm Coral
  '#D97706', // Amber
  '#7C3AED', // Royal Violet
  '#0284C7', // Cerulean
  '#DB2777', // Berry Rose
  '#4F46E5', // Indigo
];

export const CATEGORIES = [
  'All',
  'Technology',
  'Work & Culture',
  'Design',
  'Lifestyle',
  'Science',
];

export const INITIAL_POLLS = [
  {
    id: 'poll-frontend-2026',
    question: 'Which frontend styling approach do you prefer for production apps?',
    description:
      'Think about maintainability, team onboarding speed, and bundle size across mid-to-large React projects.',
    category: 'Technology',
    multipleChoice: false,
    status: 'active',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    closesLabel: 'Ends in 2 days',
    totalVoters: 342,
    options: [
      { id: 'opt-1', label: 'Tailwind CSS', votes: 148, color: OPTION_COLORS[0] },
      { id: 'opt-2', label: 'CSS Modules', votes: 89, color: OPTION_COLORS[1] },
      { id: 'opt-3', label: 'Plain CSS with Variables', votes: 61, color: OPTION_COLORS[2] },
      { id: 'opt-4', label: 'Styled Components / Emotion', votes: 44, color: OPTION_COLORS[3] },
    ],
    recentActivity: [
      { id: 'a1', optionLabel: 'Tailwind CSS', time: '2m ago' },
      { id: 'a2', optionLabel: 'CSS Modules', time: '6m ago' },
      { id: 'a3', optionLabel: 'Plain CSS with Variables', time: '11m ago' },
    ],
  },
  {
    id: 'poll-work-model',
    question: 'What is your ideal weekly work arrangement?',
    description:
      'Anonymous pulse check on productivity, collaboration, and work-life balance.',
    category: 'Work & Culture',
    multipleChoice: false,
    status: 'active',
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
    closesLabel: 'Ends in 5 days',
    totalVoters: 518,
    options: [
      { id: 'opt-1', label: 'Hybrid (2–3 days in office)', votes: 231, color: OPTION_COLORS[0] },
      { id: 'opt-2', label: 'Fully remote', votes: 197, color: OPTION_COLORS[1] },
      { id: 'opt-3', label: '4-day office week', votes: 54, color: OPTION_COLORS[2] },
      { id: 'opt-4', label: 'Fully in-office', votes: 36, color: OPTION_COLORS[4] },
    ],
    recentActivity: [
      { id: 'a1', optionLabel: 'Fully remote', time: '1m ago' },
      { id: 'a2', optionLabel: 'Hybrid (2–3 days in office)', time: '4m ago' },
    ],
  },
  {
    id: 'poll-ui-features',
    question: 'Which UI improvements matter most in a modern web dashboard?',
    description: 'Select all options that improve your daily experience the most.',
    category: 'Design',
    multipleChoice: true,
    status: 'active',
    createdAt: Date.now() - 1000 * 60 * 60 * 30,
    closesLabel: 'Ends in 1 week',
    totalVoters: 214,
    options: [
      { id: 'opt-1', label: 'Instant keyboard shortcuts', votes: 112, color: OPTION_COLORS[0] },
      { id: 'opt-2', label: 'Clean dark mode toggle', votes: 158, color: OPTION_COLORS[4] },
      { id: 'opt-3', label: 'Clear visual hierarchy & spacing', votes: 141, color: OPTION_COLORS[1] },
      { id: 'opt-4', label: 'Subtle, responsive animations', votes: 79, color: OPTION_COLORS[3] },
    ],
    recentActivity: [
      { id: 'a1', optionLabel: 'Clean dark mode toggle', time: '3m ago' },
      { id: 'a2', optionLabel: 'Clear visual hierarchy & spacing', time: '9m ago' },
    ],
  },
  {
    id: 'poll-morning-fuel',
    question: 'What is your go-to focus drink during deep work sessions?',
    description: 'Settle the timeless desk beverage debate once and for all.',
    category: 'Lifestyle',
    multipleChoice: false,
    status: 'active',
    createdAt: Date.now() - 1000 * 60 * 60 * 48,
    closesLabel: 'Ends in 3 days',
    totalVoters: 289,
    options: [
      { id: 'opt-1', label: 'Specialty coffee / Espresso', votes: 134, color: OPTION_COLORS[3] },
      { id: 'opt-2', label: 'Matcha or green tea', votes: 67, color: OPTION_COLORS[1] },
      { id: 'opt-3', label: 'Cold water / Sparkling water', votes: 58, color: OPTION_COLORS[5] },
      { id: 'opt-4', label: 'Chai / Black tea', votes: 30, color: OPTION_COLORS[2] },
    ],
    recentActivity: [
      { id: 'a1', optionLabel: 'Specialty coffee / Espresso', time: '5m ago' },
      { id: 'a2', optionLabel: 'Matcha or green tea', time: '14m ago' },
    ],
  },
  {
    id: 'poll-space-mission',
    question: 'Which space exploration milestone excites you the most?',
    description: 'Closed snapshot from last week’s science community poll.',
    category: 'Science',
    multipleChoice: false,
    status: 'closed',
    createdAt: Date.now() - 1000 * 60 * 60 * 96,
    closesLabel: 'Closed',
    totalVoters: 412,
    options: [
      { id: 'opt-1', label: 'Crewed lunar base', votes: 156, color: OPTION_COLORS[0] },
      { id: 'opt-2', label: 'Sample return from Mars', votes: 118, color: OPTION_COLORS[2] },
      { id: 'opt-3', label: 'Ocean exploration on Europa', votes: 94, color: OPTION_COLORS[5] },
      { id: 'opt-4', label: 'Next-gen exoplanet telescopes', votes: 44, color: OPTION_COLORS[4] },
    ],
    recentActivity: [
      { id: 'a1', optionLabel: 'Crewed lunar base', time: '2d ago' },
    ],
  },
];
