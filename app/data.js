// HomeLedger data: categories, fictional sample entries and localStorage persistence.
// Nothing here is a real person's account — the sample household is invented for demo.

export const STORAGE_KEY = 'homeledger.v1';

export const EXPENSE_CATEGORIES = [
  { name: 'Housing', color: '#7a5c3e' },
  { name: 'Groceries', color: '#2e7d5b' },
  { name: 'Dining Out', color: '#d97706' },
  { name: 'Transport', color: '#2563eb' },
  { name: 'Utilities', color: '#0891b2' },
  { name: 'Health', color: '#db2777' },
  { name: 'Entertainment', color: '#7c3aed' },
  { name: 'Shopping', color: '#ea580c' },
  { name: 'Education', color: '#4d7c0f' },
  { name: 'Other', color: '#6b7280' },
];

export const INCOME_CATEGORIES = [
  { name: 'Salary', color: '#2e7d5b' },
  { name: 'Freelance', color: '#2563eb' },
  { name: 'Refund', color: '#0891b2' },
  { name: 'Other Income', color: '#6b7280' },
];

export function categoryColor(type, name) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return (list.find((c) => c.name === name) || { color: '#6b7280' }).color;
}

export function monthKey(dateStr) {
  return dateStr.slice(0, 7); // '2026-11'
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function money(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

let seq = 0;
export function nextId() {
  seq += 1;
  return `e${Date.now().toString(36)}${seq}`;
}

// Sample entries: [date, type, category, amount, note]. November 2026 is the
// current month, so the dashboard opens on a full, realistic picture.
const SAMPLE_ROWS = [
  ['2026-11-01', 'income', 'Salary', 4850, 'Monthly salary'],
  ['2026-11-01', 'expense', 'Housing', 1450, 'Rent'],
  ['2026-11-02', 'expense', 'Groceries', 86.4, 'Weekly shop — farmers market'],
  ['2026-11-03', 'expense', 'Transport', 42, 'Metro card top-up'],
  ['2026-11-04', 'expense', 'Dining Out', 28.5, 'Lunch with Maya'],
  ['2026-11-06', 'expense', 'Utilities', 96.2, 'Electricity bill'],
  ['2026-11-07', 'expense', 'Groceries', 64.1, 'Weekly shop — supermarket'],
  ['2026-11-08', 'expense', 'Entertainment', 18, 'Cinema tickets'],
  ['2026-11-09', 'expense', 'Shopping', 74.99, 'Winter jacket, on sale'],
  ['2026-11-11', 'expense', 'Groceries', 92.3, 'Weekly shop — supermarket'],
  ['2026-11-12', 'expense', 'Health', 35, 'Pharmacy'],
  ['2026-11-13', 'expense', 'Dining Out', 41.8, 'Family dinner out'],
  ['2026-11-14', 'income', 'Freelance', 620, 'Weekend design work'],
  ['2026-11-14', 'expense', 'Transport', 28, 'Fuel'],
  ['2026-11-15', 'expense', 'Utilities', 58.4, 'Water and internet'],
  ['2026-11-16', 'expense', 'Groceries', 71.55, 'Weekly shop — supermarket'],
  ['2026-11-17', 'expense', 'Education', 120, 'Online photography course'],
  ['2026-11-18', 'expense', 'Dining Out', 22.4, 'Takeaway noodles'],
  ['2026-11-19', 'expense', 'Shopping', 49.9, 'Kitchenware'],
  ['2026-11-20', 'income', 'Refund', 45, 'Returned headphones'],
  ['2026-11-20', 'expense', 'Entertainment', 12.99, 'Streaming subscription'],
  ['2026-11-21', 'expense', 'Groceries', 88.75, 'Weekly shop — farmers market'],
  ['2026-11-22', 'expense', 'Transport', 36, 'Taxi to the airport'],
  ['2026-11-23', 'expense', 'Health', 68, 'Dentist check-up'],
  ['2026-11-24', 'expense', 'Dining Out', 33.6, 'Brunch'],
  ['2026-11-25', 'expense', 'Groceries', 79.2, 'Weekly shop — supermarket'],
  ['2026-11-26', 'expense', 'Shopping', 129, 'New walking shoes'],
  ['2026-11-27', 'expense', 'Utilities', 44.1, 'Gas bill'],
];

const SAMPLE_ROWS_EARLIER = [
  // October 2026 — a full month, so the trend chart has something to compare.
  ['2026-10-01', 'income', 'Salary', 4850, 'Monthly salary'],
  ['2026-10-01', 'expense', 'Housing', 1450, 'Rent'],
  ['2026-10-03', 'expense', 'Groceries', 91.2, 'Weekly shop'],
  ['2026-10-05', 'expense', 'Transport', 38, 'Metro card top-up'],
  ['2026-10-07', 'expense', 'Utilities', 102.5, 'Electricity bill'],
  ['2026-10-09', 'expense', 'Dining Out', 54.3, 'Birthday dinner'],
  ['2026-10-10', 'expense', 'Groceries', 77.8, 'Weekly shop'],
  ['2026-10-12', 'expense', 'Entertainment', 24, 'Concert ticket'],
  ['2026-10-14', 'expense', 'Shopping', 210, 'Autumn coat'],
  ['2026-10-16', 'income', 'Freelance', 380, 'Logo refresh'],
  ['2026-10-17', 'expense', 'Groceries', 84.6, 'Weekly shop'],
  ['2026-10-19', 'expense', 'Health', 42, 'Pharmacy'],
  ['2026-10-21', 'expense', 'Transport', 31, 'Fuel'],
  ['2026-10-23', 'expense', 'Dining Out', 36.9, 'Takeaway sushi'],
  ['2026-10-24', 'expense', 'Groceries', 69.4, 'Weekly shop'],
  ['2026-10-26', 'expense', 'Utilities', 61.7, 'Water and internet'],
  ['2026-10-28', 'expense', 'Education', 89, 'Cooking class'],
  ['2026-10-30', 'expense', 'Groceries', 81.5, 'Weekly shop'],
  // September 2026.
  ['2026-09-01', 'income', 'Salary', 4850, 'Monthly salary'],
  ['2026-09-01', 'expense', 'Housing', 1450, 'Rent'],
  ['2026-09-05', 'expense', 'Groceries', 88.9, 'Weekly shop'],
  ['2026-09-08', 'expense', 'Transport', 45, 'Metro card top-up'],
  ['2026-09-10', 'expense', 'Utilities', 98.3, 'Electricity bill'],
  ['2026-09-12', 'expense', 'Groceries', 76.2, 'Weekly shop'],
  ['2026-09-15', 'expense', 'Dining Out', 47.5, 'Dinner with friends'],
  ['2026-09-18', 'expense', 'Shopping', 156, 'New desk chair'],
  ['2026-09-19', 'expense', 'Groceries', 83.7, 'Weekly shop'],
  ['2026-09-22', 'expense', 'Health', 29, 'Pharmacy'],
  ['2026-09-25', 'expense', 'Entertainment', 15, 'Streaming subscription'],
  ['2026-09-26', 'expense', 'Groceries', 71.9, 'Weekly shop'],
  ['2026-09-28', 'expense', 'Transport', 33, 'Fuel'],
  // August 2026 — lighter, a holiday month.
  ['2026-08-01', 'income', 'Salary', 4850, 'Monthly salary'],
  ['2026-08-01', 'expense', 'Housing', 1450, 'Rent'],
  ['2026-08-04', 'expense', 'Groceries', 79.5, 'Weekly shop'],
  ['2026-08-10', 'expense', 'Transport', 210, 'Train tickets — holiday'],
  ['2026-08-12', 'expense', 'Dining Out', 88.4, 'Holiday meals'],
  ['2026-08-18', 'expense', 'Groceries', 66.3, 'Weekly shop'],
  ['2026-08-24', 'expense', 'Utilities', 87.6, 'Electricity bill'],
  ['2026-08-26', 'expense', 'Entertainment', 42, 'Museum and film'],
];

export const DEFAULT_BUDGETS = {
  Housing: 1500,
  Groceries: 450,
  'Dining Out': 200,
  Transport: 150,
  Utilities: 220,
  Health: 100,
  Entertainment: 80,
  Shopping: 200,
  Education: 150,
  Other: 100,
};

export function sampleEntries() {
  return [...SAMPLE_ROWS, ...SAMPLE_ROWS_EARLIER].map(([date, type, category, amount, note], i) => ({
    id: `sample-${i}`,
    date,
    type,
    category,
    amount,
    note,
  }));
}

export function blankState() {
  return { entries: [], budgets: { ...DEFAULT_BUDGETS } };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.entries) || typeof parsed.budgets !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function seedSample() {
  const state = { entries: sampleEntries(), budgets: { ...DEFAULT_BUDGETS } };
  saveState(state);
  return state;
}

export function entriesInMonth(entries, key) {
  return entries.filter((e) => monthKey(e.date) === key);
}

export function sumBy(entries, type) {
  return entries.filter((e) => e.type === type).reduce((s, e) => s + e.amount, 0);
}

export function spentByCategory(entries) {
  const out = {};
  for (const e of entries) {
    if (e.type !== 'expense') continue;
    out[e.category] = (out[e.category] || 0) + e.amount;
  }
  return out;
}

export function lastMonths(currentKey, count) {
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) keys.push(shiftMonth(currentKey, -i));
  return keys;
}
