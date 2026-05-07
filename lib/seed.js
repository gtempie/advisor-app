// Seed data pushed to InstantDB on first launch
export const SEED_CLIENTS = [
  { id: 'c1', name: 'Sipho Mthembu', initials: 'SM', aum: 2400000, products: ['Investment','Life'], tier: 'A', lastContact: '3d ago', reviewDue: '2026-06-12', risk: 'Moderate', source: 'Referral', joined: '2023-08', revenue: 28800, color: '#F26522' },
  { id: 'c2', name: 'Carla de Wet', initials: 'CdW', aum: 1850000, products: ['RA','Tax-Free'], tier: 'A', lastContact: '1w ago', reviewDue: '2026-05-20', risk: 'Conservative', source: 'LinkedIn', joined: '2024-01', revenue: 22200, color: '#FFB81C' },
  { id: 'c3', name: 'Lerato Pillay', initials: 'LP', aum: 980000, products: ['Investment'], tier: 'B', lastContact: '2d ago', reviewDue: '2026-05-03', risk: 'Aggressive', source: 'Referral', joined: '2024-06', revenue: 11760, color: '#D72E1C' },
  { id: 'c4', name: 'Khumalo SMME (Pty)', initials: 'KS', aum: 1200000, products: ['Group Risk','Saving'], tier: 'A', lastContact: '5d ago', reviewDue: '2026-07-01', risk: 'Moderate', source: 'Cold outreach', joined: '2024-11', revenue: 14400, color: '#2E8B57' },
  { id: 'c5', name: 'Sarah van der Merwe', initials: 'SvdM', aum: 3200000, products: ['Investment','Estate'], tier: 'A', lastContact: 'Today', reviewDue: '2026-04-30', risk: 'Moderate', source: 'Referral', joined: '2022-03', revenue: 38400, color: '#F26522' },
  { id: 'c6', name: 'Botha Family Trust', initials: 'BFT', aum: 4100000, products: ['Investment','Life','Estate'], tier: 'A', lastContact: '1d ago', reviewDue: '2026-05-28', risk: 'Moderate', source: 'Existing client', joined: '2021-07', revenue: 49200, color: '#D72E1C' },
];

export const SEED_DEALS = [
  { id: 'd1', name: 'M. Williams', product: 'Investment review', value: 850000, days: 2, probability: 10, source: 'Referral', stage: 'Lead', hot: false },
  { id: 'd2', name: 'K. Patel', product: 'Retirement annuity', value: 320000, days: 1, probability: 10, source: 'Website', stage: 'Lead', hot: false },
  { id: 'd3', name: 'S. van der Merwe', product: 'Comprehensive plan', value: 1800000, days: 8, probability: 30, source: 'Referral', stage: 'Discovery', hot: false },
  { id: 'd4', name: 'P. Naidoo', product: 'Retirement annuity', value: 480000, days: 18, probability: 75, source: 'Referral', stage: 'Proposal', hot: true },
  { id: 'd5', name: 'Botha Trust', product: 'Investment + life', value: 960000, days: 22, probability: 60, source: 'Existing client', stage: 'Proposal', hot: false },
  { id: 'd6', name: 'L. Pillay', product: 'Life + disability', value: 280000, days: 28, probability: 90, source: 'Referral', stage: 'Closing', hot: true },
];

export const SEED_ACTIVITIES = [
  { id: 'a1', type: 'call', duration: 28, when: 'Today, 10:45', date: '2026-05-04', contact: 'Sarah van der Merwe', outcome: 'Annual review booked for Apr 30', positive: true, billable: false },
  { id: 'a2', type: 'meeting', duration: 60, when: 'Today, 09:00', date: '2026-05-04', contact: 'P. Naidoo', outcome: 'Walked through RA proposal — verbal yes', positive: true, billable: true },
  { id: 'a3', type: 'email', duration: 8, when: 'Yesterday, 17:20', date: '2026-05-03', contact: 'Botha Trust', outcome: 'Sent updated estate planning doc', positive: true, billable: false },
  { id: 'a4', type: 'call', duration: 15, when: 'Yesterday, 14:00', date: '2026-05-03', contact: 'K. Patel', outcome: 'Voicemail — re-attempt Friday', positive: false, billable: false },
];

export const SEED_EVENTS = [
  { id: 'e1', title: 'P. Naidoo — close call', date: '2026-05-06', time: '09:00', kind: 'meeting', priority: 'high', color: '#D72E1C', googleEventId: null },
  { id: 'e2', title: 'Sarah vdM — annual review', date: '2026-05-07', time: '10:00', kind: 'review', priority: 'high', color: '#F26522', googleEventId: null },
  { id: 'e3', title: 'K. Patel — discovery follow-up', date: '2026-05-08', time: '09:30', kind: 'call', priority: 'med', color: '#F26522', googleEventId: null },
  { id: 'e4', title: 'Weekly pipeline planning', date: '2026-05-11', time: '08:00', kind: 'task', priority: 'low', color: '#A89F92', googleEventId: null },
];
