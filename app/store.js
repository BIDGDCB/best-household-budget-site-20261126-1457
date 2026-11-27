// Hearth & Ledger — state and calculations.
// State lives in memory and is mirrored to localStorage when the browser allows it;
// if storage is unavailable (private mode, hosted preview) the site keeps working
// in memory and nothing is sent anywhere.

import { BUDGETS, CATEGORIES, GOALS, INCOME, TRANSACTIONS, DEFAULT_MONTH } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch (_e) {
    return null;
  }
}

function persist(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_e) {
    // Storage unavailable — the in-memory state is the source of truth.
  }
}

const saved = loadSaved();

export const state = {
  month: DEFAULT_MONTH,
  transactions: saved?.transactions ?? TRANSACTIONS.map((t) => ({ ...t })),
  budgets: saved?.budgets ?? { ...BUDGETS },
  goals: saved?.goals ?? GOALS.map((g) => ({ ...g })),
  income: saved?.income ?? structuredClone(INCOME),
};

export function saveState() { persist(state); }

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function monthTransactions(ym) {
  return state.transactions
    .filter((t) => t.date.startsWith(ym))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthIncome(ym) {
  return (state.income[ym] ?? []).reduce((sum, row) => sum + row.amount, 0);
}

export function monthSpending(ym) {
  return monthTransactions(ym)
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function spentByCategory(ym) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of monthTransactions(ym)) {
    if (t.amount < 0) out[t.category] = (out[t.category] ?? 0) + Math.abs(t.amount);
  }
  return out;
}

export function totalBudget() {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

export function addTransaction(tx) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.push({ id, ...tx });
  saveState();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount));
  saveState();
}

export function addGoal(goal) {
  const id = 'g' + Date.now().toString(36);
  state.goals.push({ id, saved: 0, ...goal });
  saveState();
  return id;
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal || amount <= 0) return false;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState();
  return true;
}

export function resetDemo() {
  state.transactions = TRANSACTIONS.map((t) => ({ ...t }));
  state.budgets = { ...BUDGETS };
  state.goals = GOALS.map((g) => ({ ...g }));
  state.income = structuredClone(INCOME);
  saveState();
}
