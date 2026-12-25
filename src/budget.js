// Trip budget tracker. Everything is stored on the device only
// (localStorage), no account needed. Amounts are kept canonically in THB;
// the UI converts with the same live FX rates as place prices
// (state.fxRates in main.js: 1 THB = rate ILS/USD). Each expense also
// remembers the amount/currency the user typed, and its THB value is
// fixed at entry time so old expenses do not drift when rates move.

export const BUDGET_KEY = "sabai-budget";
export const BUDGET_CATEGORIES = ["food", "transport", "hotel", "activities", "shopping", "other"];
export const BUDGET_CURRENCIES = ["THB", "ILS", "USD"];

const FX_FALLBACK = { ILS: 0.103, USD: 0.028 };

function rateFor(currency, rates) {
  if (currency === "THB") return 1;
  const rate = Number(rates?.[currency]);
  return rate > 0 ? rate : FX_FALLBACK[currency] || 1;
}

// Convert an amount in THB/ILS/USD to canonical THB.
export function toThb(amount, currency, rates) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return 0;
  return currency === "THB" ? value : value / rateFor(currency, rates);
}

// Convert canonical THB to THB/ILS/USD for display.
export function fromThb(thb, currency, rates) {
  const value = Number(thb);
  if (!Number.isFinite(value)) return 0;
  return currency === "THB" ? value : value * rateFor(currency, rates);
}

export function emptyBudget() {
  return { budgetThb: 0, expenses: [] };
}

function cleanExpense(raw) {
  if (!raw || typeof raw !== "object") return null;
  const amount = Number(raw.amount);
  const thb = Number(raw.thb);
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(thb) || thb <= 0) return null;
  return {
    id: String(raw.id || ""),
    amount,
    currency: BUDGET_CURRENCIES.includes(raw.currency) ? raw.currency : "THB",
    thb,
    category: BUDGET_CATEGORIES.includes(raw.category) ? raw.category : "other",
    note: String(raw.note || "").slice(0, 120),
    date: /^\d{4}-\d{2}-\d{2}$/.test(raw.date || "") ? raw.date : "",
    createdAt: Number(raw.createdAt) || 0,
  };
}

export function loadBudget() {
  try {
    const raw = JSON.parse(localStorage.getItem(BUDGET_KEY) || "null");
    if (!raw || typeof raw !== "object") return emptyBudget();
    return {
      budgetThb: Number(raw.budgetThb) > 0 ? Number(raw.budgetThb) : 0,
      expenses: (Array.isArray(raw.expenses) ? raw.expenses : [])
        .map(cleanExpense)
        .filter((expense) => expense && expense.id),
    };
  } catch {
    return emptyBudget();
  }
}

export function saveBudget(budget) {
  try {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budget));
  } catch {
    /* storage full/unavailable: keep the in-memory copy */
  }
}

export function addExpense(budget, { amount, currency, category, note, date }, rates) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return null;
  const expense = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    amount: value,
    currency: BUDGET_CURRENCIES.includes(currency) ? currency : "THB",
    thb: toThb(value, currency, rates),
    category: BUDGET_CATEGORIES.includes(category) ? category : "other",
    note: String(note || "").trim().slice(0, 120),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date || "") ? date : new Date().toISOString().slice(0, 10),
    createdAt: Date.now(),
  };
  budget.expenses = [expense, ...budget.expenses];
  return expense;
}

export function deleteExpense(budget, id) {
  const before = budget.expenses.length;
  budget.expenses = budget.expenses.filter((expense) => expense.id !== id);
  return budget.expenses.length !== before;
}

// Newest first: by expense date, then by when it was entered.
export function sortedExpenses(budget) {
  return [...budget.expenses].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
  );
}

export function budgetTotals(budget) {
  const byCategory = {};
  let spentThb = 0;
  for (const expense of budget.expenses) {
    spentThb += expense.thb;
    byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.thb;
  }
  const budgetThb = Number(budget.budgetThb) > 0 ? Number(budget.budgetThb) : 0;
  return {
    budgetThb,
    spentThb,
    remainingThb: budgetThb - spentThb,
    byCategory,
    // 0..1 for the progress bar; over-budget stays pinned at 1.
    progress: budgetThb > 0 ? Math.min(1, spentThb / budgetThb) : 0,
    overBudget: budgetThb > 0 && spentThb > budgetThb,
  };
}
