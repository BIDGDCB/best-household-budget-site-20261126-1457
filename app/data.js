// Hearth & Ledger — the Alvarez household's budget data.
// All figures are the household's own sample month data, kept in this file so the
// site works with no network request. Months are keyed "YYYY-MM".

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: ['Maya (salary)', 'Tom (salary)', 'Leo, 9', 'Nina, 6'],
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing',      name: 'Housing',      color: '#1f5138', icon: '⌂' },
  { id: 'groceries',    name: 'Groceries',    color: '#2e7d52', icon: '◍' },
  { id: 'utilities',    name: 'Utilities',    color: '#3f8f7b', icon: '⚡' },
  { id: 'transport',    name: 'Transport',    color: '#e8a13c', icon: '➤' },
  { id: 'dining',        name: 'Dining out',  color: '#c96a2b', icon: '✦' },
  { id: 'entertainment',name: 'Entertainment',color: '#7a5fb0', icon: '♪' },
  { id: 'health',       name: 'Health',      color: '#4a7fb5', icon: '+' },
  { id: 'kids',         name: 'Kids & school',color: '#b3402e', icon: '✎' },
  { id: 'other',        name: 'Everything else', color: '#8a7f6d', icon: '•' },
];

export const MONTHS = ['2026-09', '2026-10', '2026-11'];
export const DEFAULT_MONTH = '2026-11';

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// Planned monthly budget per category (the household's November plan).
export const BUDGETS = {
  housing: 1850, groceries: 720, utilities: 310, transport: 420,
  dining: 260, entertainment: 180, health: 220, kids: 340, other: 150,
};

// Monthly income sources.
export const INCOME = {
  '2026-09': [
    { source: 'Maya — salary', amount: 3850 },
    { source: 'Tom — salary', amount: 2900 },
    { source: 'Tom — weekend tutoring', amount: 240 },
  ],
  '2026-10': [
    { source: 'Maya — salary', amount: 3850 },
    { source: 'Tom — salary', amount: 2900 },
    { source: 'Tom — weekend tutoring', amount: 180 },
  ],
  '2026-11': [
    { source: 'Maya — salary', amount: 3850 },
    { source: 'Tom — salary', amount: 2900 },
    { source: 'Tom — weekend tutoring', amount: 300 },
    { source: 'Sold old bike', amount: 120 },
  ],
};

// Transactions: { id, date, payee, category, amount (negative = spending), note }
export const TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 't1101', date: '2026-11-01', payee: 'Maple Court rent', category: 'housing', amount: -1850, note: 'Monthly rent' },
  { id: 't1102', date: '2026-11-02', payee: 'GreenMart', category: 'groceries', amount: -142.60, note: 'Weekly shop' },
  { id: 't1103', date: '2026-11-02', payee: 'City Power & Light', category: 'utilities', amount: -118.40, note: 'Electricity' },
  { id: 't1104', date: '2026-11-03', payee: 'Metro transit pass', category: 'transport', amount: -96.00, note: 'Maya monthly pass' },
  { id: 't1105', date: '2026-11-04', payee: 'Corner Bakery', category: 'dining', amount: -23.50, note: 'Lunch with Tom' },
  { id: 't1106', date: '2026-11-05', payee: 'GreenMart', category: 'groceries', amount: -86.20, note: 'Top-up shop' },
  { id: 't1107', date: '2026-11-06', payee: 'Sunoco fuel', category: 'transport', amount: -54.80, note: 'Family car' },
  { id: 't1108', date: '2026-11-07', payee: 'Cinema City', category: 'entertainment', amount: -38.00, note: 'Family film night' },
  { id: 't1109', date: '2026-11-08', payee: 'GreenMart', category: 'groceries', amount: -158.90, note: 'Weekly shop' },
  { id: 't1110', date: '2026-11-09', payee: 'Water & sewer', category: 'utilities', amount: -64.20, note: 'Monthly bill' },
  { id: 't1111', date: '2026-11-10', payee: 'Leo piano lessons', category: 'kids', amount: -120.00, note: 'November lessons' },
  { id: 't1112', date: '2026-11-11', payee: 'Pharmacy Plus', category: 'health', amount: -42.30, note: 'Nina prescription' },
  { id: 't1113', date: '2026-11-12', payee: 'Pasta House', category: 'dining', amount: -67.40, note: 'Dinner out' },
  { id: 't1114', date: '2026-11-13', payee: 'GreenMart', category: 'groceries', amount: -131.45, note: 'Weekly shop' },
  { id: 't1115', date: '2026-11-14', payee: 'Streaming — Streamly', category: 'entertainment', amount: -14.99, note: 'Monthly plan' },
  { id: 't1116', date: '2026-11-15', payee: 'Sunoco fuel', category: 'transport', amount: -48.60, note: 'Family car' },
  { id: 't1117', date: '2026-11-16', payee: 'Internet — FiberNet', category: 'utilities', amount: -59.00, note: 'Monthly bill' },
  { id: 't1118', date: '2026-11-17', payee: 'GreenMart', category: 'groceries', amount: -97.75, note: 'Weekly shop' },
  { id: 't1119', date: '2026-11-18', payee: 'Dentist — Dr. Rao', category: 'health', amount: -85.00, note: 'Leo check-up' },
  { id: 't1120', date: '2026-11-19', payee: 'School lunch fund', category: 'kids', amount: -60.00, note: 'Leo & Nina' },
  { id: 't1121', date: '2026-11-20', payee: 'Burger Joint', category: 'dining', amount: -41.20, note: 'Friday treat' },
  { id: 't1122', date: '2026-11-21', payee: 'GreenMart', category: 'groceries', amount: -121.30, note: 'Weekly shop' },
  { id: 't1123', date: '2026-11-22', payee: 'Bookshop — Chapter One', category: 'entertainment', amount: -28.50, note: 'Books for Maya' },
  { id: 't1124', date: '2026-11-23', payee: 'Car insurance', category: 'transport', amount: -132.00, note: 'Monthly premium' },
  { id: 't1125', date: '2026-11-24', payee: 'GreenMart', category: 'groceries', amount: -88.40, note: 'Thanksgiving prep' },
  { id: 't1126', date: '2026-11-25', payee: 'Thanksgiving groceries', category: 'groceries', amount: -96.75, note: 'Extra for the holiday' },
  { id: 't1127', date: '2026-11-26', payee: 'Nina dance class', category: 'kids', amount: -95.00, note: 'November term' },
  { id: 't1128', date: '2026-11-27', payee: 'Hardware store', category: 'other', amount: -34.90, note: 'Light bulbs & batteries' },
  // ---- October 2026 (for the trend report) ----
  { id: 't1001', date: '2026-10-01', payee: 'Maple Court rent', category: 'housing', amount: -1850, note: 'Monthly rent' },
  { id: 't1002', date: '2026-10-03', payee: 'GreenMart', category: 'groceries', amount: -148.20, note: 'Weekly shop' },
  { id: 't1003', date: '2026-10-05', payee: 'City Power & Light', category: 'utilities', amount: -132.75, note: 'Electricity' },
  { id: 't1004', date: '2026-10-07', payee: 'GreenMart', category: 'groceries', amount: -121.40, note: 'Weekly shop' },
  { id: 't1005', date: '2026-10-09', payee: 'Sunoco fuel', category: 'transport', amount: -61.20, note: 'Family car' },
  { id: 't1006', date: '2026-10-11', payee: 'Leo piano lessons', category: 'kids', amount: -120.00, note: 'October lessons' },
  { id: 't1007', date: '2026-10-14', payee: 'GreenMart', category: 'groceries', amount: -139.80, note: 'Weekly shop' },
  { id: 't1008', date: '2026-10-16', payee: 'Pasta House', category: 'dining', amount: -72.10, note: 'Dinner out' },
  { id: 't1009', date: '2026-10-18', payee: 'Cinema City', category: 'entertainment', amount: -44.00, note: 'Film night' },
  { id: 't1010', date: '2026-10-21', payee: 'GreenMart', category: 'groceries', amount: -118.55, note: 'Weekly shop' },
  { id: 't1011', date: '2026-10-23', payee: 'Pharmacy Plus', category: 'health', amount: -56.80, note: 'Allergy medicine' },
  { id: 't1012', date: '2026-10-25', payee: 'Sunoco fuel', category: 'transport', amount: -57.40, note: 'Family car' },
  { id: 't1013', date: '2026-10-27', payee: 'Water & sewer', category: 'utilities', amount: -61.90, note: 'Monthly bill' },
  { id: 't1014', date: '2026-10-28', payee: 'Internet — FiberNet', category: 'utilities', amount: -59.00, note: 'Monthly bill' },
  { id: 't1015', date: '2026-10-30', payee: 'School lunch fund', category: 'kids', amount: -60.00, note: 'Leo & Nina' },
  // ---- September 2026 ----
  { id: 't0901', date: '2026-09-01', payee: 'Maple Court rent', category: 'housing', amount: -1850, note: 'Monthly rent' },
  { id: 't0902', date: '2026-09-04', payee: 'GreenMart', category: 'groceries', amount: -152.30, note: 'Weekly shop' },
  { id: 't0903', date: '2026-09-06', payee: 'City Power & Light', category: 'utilities', amount: -141.10, note: 'Electricity' },
  { id: 't0904', date: '2026-09-09', payee: 'GreenMart', category: 'groceries', amount: -128.60, note: 'Weekly shop' },
  { id: 't0905', date: '2026-09-12', payee: 'Sunoco fuel', category: 'transport', amount: -58.90, note: 'Family car' },
  { id: 't0906', date: '2026-09-14', payee: 'Leo piano lessons', category: 'kids', amount: -120.00, note: 'September lessons' },
  { id: 't0907', date: '2026-09-17', payee: 'GreenMart', category: 'groceries', amount: -144.75, note: 'Weekly shop' },
  { id: 't0908', date: '2026-09-19', payee: 'Pasta House', category: 'dining', amount: -64.80, note: 'Dinner out' },
  { id: 't0909', date: '2026-09-22', payee: 'GreenMart', category: 'groceries', amount: -119.40, note: 'Weekly shop' },
  { id: 't0910', date: '2026-09-24', payee: 'Dentist — Dr. Rao', category: 'health', amount: -110.00, note: 'Maya check-up' },
  { id: 't0911', date: '2026-09-26', payee: 'Cinema City', category: 'entertainment', amount: -36.00, note: 'Film night' },
  { id: 't0912', date: '2026-09-28', payee: 'School supplies', category: 'kids', amount: -87.50, note: 'New school year' },
];

// Savings goals: { id, name, target, saved, deadline, note }
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4350, deadline: '2027-03-31', note: 'Three months of essentials, kept in a separate savings account.' },
  { id: 'g2', name: 'Family holiday — coast trip', target: 2400, saved: 1180, deadline: '2027-06-15', note: 'A week by the sea next summer, Leo and Nina included.' },
  { id: 'g3', name: 'Replace the family car', target: 9000, saved: 2100, deadline: '2027-12-31', note: 'Saving a little each month toward a newer, safer car.' },
  { id: 'g4', name: 'Nina’s birthday party', target: 350, saved: 350, deadline: '2026-12-05', note: 'Fully funded — cake, decorations and ten small guests.' },
];

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
}
