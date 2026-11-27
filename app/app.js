// Hearth & Ledger — router and boot.
// Hash routes: #/dashboard, #/transactions, #/budgets, #/goals, #/reports.
// The month picker at the top re-renders whichever page is showing.

import { MONTHS, monthLabel } from './data.js';
import { state } from './store.js';
import {
  dashboardView, dashboardMount,
  transactionsView, transactionsMount,
  budgetsView, budgetsMount,
  goalsView, goalsMount,
  reportsView, reportsMount,
} from './views.js';

const ROUTES = {
  dashboard: { view: dashboardView, mount: dashboardMount },
  transactions: { view: transactionsView, mount: transactionsMount },
  budgets: { view: budgetsView, mount: budgetsMount },
  goals: { view: goalsView, mount: goalsMount },
  reports: { view: reportsView, mount: reportsMount },
};

const viewEl = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');

for (const ym of MONTHS) {
  const opt = document.createElement('option');
  opt.value = ym;
  opt.textContent = monthLabel(ym);
  monthSelect.appendChild(opt);
}
monthSelect.value = state.month;

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  render();
});

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  const { view, mount } = ROUTES[route];
  viewEl.innerHTML = view();
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  mount(viewEl);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
window.addEventListener('hl:rerender', render);
render();
