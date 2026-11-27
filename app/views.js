// Hearth & Ledger — page views. Each view is a function returning HTML for the
// current month, plus a mount() that wires up its controls and draws its charts.

import { CATEGORIES, MONTHS, monthLabel, money, money0 } from './data.js';
import {
  state, categoryById, monthTransactions, monthIncome, monthSpending,
  spentByCategory, totalBudget, addTransaction, deleteTransaction,
  setBudget, addGoal, contributeToGoal,
} from './store.js';
import { drawCategoryBars, drawDonut, drawTrend } from './charts.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function dateLabel(d) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function txRow(t) {
  const cat = categoryById(t.category);
  const cls = t.amount < 0 ? 'neg' : 'pos';
  return `<tr>
    <td>${dateLabel(t.date)}</td>
    <td><span class="cat-dot" style="background:${cat.color}"></span>${esc(t.payee)}<br><span class="notice">${esc(t.note || '')}</span></td>
    <td class="hide-phone">${esc(cat.name)}</td>
    <td class="num"><span class="${cls}">${money(t.amount)}</span></td>
    <td class="num"><button class="danger small" data-del-tx="${t.id}" type="button">Delete</button></td>
  </tr>`;
}

function bindDeleteButtons(root) {
  root.querySelectorAll('[data-del-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('Delete this transaction?')) {
        deleteTransaction(btn.dataset.delTx);
        window.dispatchEvent(new Event('hl:rerender'));
      }
    });
  });
}

function addTxForm() {
  const cats = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  return `<form id="addTxForm">
    <div class="form-row">
      <div class="field"><label for="txPayee">Payee / description</label>
        <input id="txPayee" name="payee" required maxlength="80" placeholder="e.g. GreenMart"></div>
      <div class="field"><label for="txAmount">Amount ($) — negative for spending</label>
        <input id="txAmount" name="amount" type="number" step="0.01" required placeholder="-45.20"></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="txCategory">Category</label><select id="txCategory" name="category">${cats}</select></div>
      <div class="field"><label for="txDate">Date</label><input id="txDate" name="date" type="date" required value="${state.month}-15"></div>
    </div>
    <div class="field"><label for="txNote">Note (optional)</label><input id="txNote" name="note" maxlength="120" placeholder="What was this for?"></div>
    <button type="submit">Add transaction</button>
  </form>`;
}

function bindAddTxForm(root) {
  const form = root.querySelector('#addTxForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount === 0) return;
    addTransaction({
      date: String(data.get('date')),
      payee: String(data.get('payee')).trim(),
      category: String(data.get('category')),
      amount,
      note: String(data.get('note') || '').trim(),
    });
    window.dispatchEvent(new Event('hl:rerender'));
  });
}

// ---------------- Dashboard ----------------
export function dashboardView() {
  const ym = state.month;
  const income = monthIncome(ym);
  const spent = monthSpending(ym);
  const left = income - spent;
  const spentByCat = spentByCategory(ym);
  const budget = totalBudget();
  const over = CATEGORIES.filter((c) => spentByCat[c.id] > state.budgets[c.id]);
  const recent = monthTransactions(ym).slice(0, 6);
  const savedTotal = state.goals.reduce((a, g) => a + g.saved, 0);
  const targetTotal = state.goals.reduce((a, g) => a + g.target, 0);

  const callout = over.length
    ? `<div class="callout bad"><p><b>Over budget this month:</b> ${over.map((c) => `${esc(c.name)} by ${money(spentByCat[c.id] - state.budgets[c.id])}`).join(', ')}. See <a href="#/budgets">Budgets</a> to adjust the plan.</p></div>`
    : `<div class="callout"><p><b>On track.</b> Every category is inside its budget for ${esc(monthLabel(ym))}. Nice work, Alvarez household.</p></div>`;

  return `
  <div class="page-head">
    <h1>${esc(monthLabel(ym))} at a glance</h1>
    <p>${esc('The Alvarez household')} — ${CATEGORIES.length} spending categories, ${monthTransactions(ym).length} transactions so far this month.</p>
  </div>
  ${callout}
  <div class="grid four">
    <div class="card stat"><div class="label">Income</div><div class="value positive">${money0(income)}</div><div class="sub">${(state.income[ym] ?? []).length} sources this month</div></div>
    <div class="card stat"><div class="label">Spent</div><div class="value negative">${money0(spent)}</div><div class="sub">of ${money0(budget)} budgeted</div></div>
    <div class="card stat"><div class="label">Left to spend</div><div class="value ${left >= 0 ? 'positive' : 'negative'}">${money0(left)}</div><div class="sub">${left >= 0 ? 'Still in the black' : 'Over income — see Reports'}</div></div>
    <div class="card stat"><div class="label">Saved toward goals</div><div class="value">${money0(savedTotal)}</div><div class="sub">of ${money0(targetTotal)} across ${state.goals.length} goals</div></div>
  </div>
  <div class="grid two" style="margin-top:16px">
    <div class="card">
      <h2>Where the money went</h2>
      <p class="hint">Spending by category, against the monthly budget.</p>
      <canvas class="chart" id="dashBars" role="img" aria-label="Bar chart of spending by category"></canvas>
    </div>
    <div class="card">
      <h2>Spending share</h2>
      <p class="hint">Housing is the biggest slice, as it should be — the rest is where choices live.</p>
      <canvas class="chart" id="dashDonut" role="img" aria-label="Donut chart of spending share"></canvas>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2>Latest transactions</h2>
    <table>
      <thead><tr><th>Date</th><th>Payee</th><th class="hide-phone">Category</th><th class="num">Amount</th><th class="num"></th></tr></thead>
      <tbody>${recent.map(txRow).join('') || '<tr><td colspan="5" class="empty">No transactions yet this month.</td></tr>'}</tbody>
    </table>
    <p style="margin:12px 0 0"><a href="#/transactions">See all ${monthTransactions(ym).length} transactions →</a></p>
  </div>`;
}

export function dashboardMount(root) {
  const ym = state.month;
  const spentByCat = spentByCategory(ym);
  drawCategoryBars(root.querySelector('#dashBars'), CATEGORIES.map((c) => ({
    name: c.name, color: c.color, spent: spentByCat[c.id], budget: state.budgets[c.id],
  })));
  drawDonut(root.querySelector('#dashDonut'), CATEGORIES.map((c) => ({
    name: c.name, color: c.color, value: spentByCat[c.id],
  })));
  bindDeleteButtons(root);
}

// ---------------- Transactions ----------------
export function transactionsView() {
  const ym = state.month;
  const txs = monthTransactions(ym);
  const cats = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  return `
  <div class="page-head">
    <h1>Transactions — ${esc(monthLabel(ym))}</h1>
    <p>${txs.length} transactions, ${money(monthSpending(ym))} spent. Search, filter by category, add your own, or delete a mistake.</p>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field"><label for="txSearch">Search payee or note</label><input id="txSearch" type="search" placeholder="e.g. GreenMart"></div>
      <div class="field"><label for="txCat">Category</label><select id="txCat"><option value="">All categories</option>${cats}</select></div>
      <div class="field"><label for="txDir">Show</label><select id="txDir"><option value="">All</option><option value="spend">Spending only</option><option value="income">Income only</option></select></div>
    </div>
    <table>
      <thead><tr><th>Date</th><th>Payee</th><th class="hide-phone">Category</th><th class="num">Amount</th><th class="num"></th></tr></thead>
      <tbody id="txBody">${txs.map(txRow).join('') || '<tr><td colspan="5" class="empty">No transactions match.</td></tr>'}</tbody>
    </table>
    <p class="notice" id="txCount" style="margin-top:12px"></p>
  </div>
  <div class="card" style="margin-top:16px">
    <h2>Add a transaction</h2>
    ${addTxForm()}
  </div>`;
}

export function transactionsMount(root) {
  const ym = state.month;
  const all = monthTransactions(ym);
  const body = root.querySelector('#txBody');
  const count = root.querySelector('#txCount');
  const search = root.querySelector('#txSearch');
  const cat = root.querySelector('#txCat');
  const dir = root.querySelector('#txDir');

  function apply() {
    const q = search.value.trim().toLowerCase();
    const filtered = all.filter((t) => {
      if (cat.value && t.category !== cat.value) return false;
      if (dir.value === 'spend' && t.amount >= 0) return false;
      if (dir.value === 'income' && t.amount < 0) return false;
      if (q && !(t.payee.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q))) return false;
      return true;
    });
    body.innerHTML = filtered.map(txRow).join('') || '<tr><td colspan="5" class="empty">No transactions match.</td></tr>';
    const spent = filtered.filter((t) => t.amount < 0).reduce((a, t) => a + Math.abs(t.amount), 0);
    count.textContent = `Showing ${filtered.length} of ${all.length} transactions · ${money(spent)} spent in this view.`;
    bindDeleteButtons(body);
  }
  [search, cat, dir].forEach((el) => el.addEventListener('input', apply));
  apply();
  bindAddTxForm(root);
}

// ---------------- Budgets ----------------
export function budgetsView() {
  const ym = state.month;
  const spentByCat = spentByCategory(ym);
  const budget = totalBudget();
  const spent = monthSpending(ym);
  const rows = CATEGORIES.map((c) => {
    const s = spentByCat[c.id];
    const b = state.budgets[c.id];
    const pct = b > 0 ? Math.min(100, Math.round((s / b) * 100)) : 0;
    const overBy = s - b;
    const cls = overBy > 0 ? 'over' : pct >= 80 ? 'warn' : '';
    const note = overBy > 0
      ? `<span class="over-by">${money(overBy)} over budget</span>`
      : `${money(b - s)} left`;
    return `<div class="budget-row">
      <div class="row-top"><span class="cat"><span class="cat-dot" style="background:${c.color}"></span>${esc(c.name)}</span>
      <span class="fig">${money(s)} of ${money(b)} · ${note}</span></div>
      <div class="meter" role="img" aria-label="${esc(c.name)} ${pct}% of budget used"><span class="${cls}" style="width:${pct}%"></span></div>
      <div class="row-note">Monthly budget
        <input type="number" min="0" step="10" value="${b}" data-budget-for="${c.id}" aria-label="Monthly budget for ${esc(c.name)}" style="width:90px;padding:4px 6px;font:inherit;border:1px solid #cfc4ab;border-radius:7px">
        <button class="secondary small" type="button" data-save-budget="${c.id}">Save</button>
      </div>
    </div>`;
  }).join('');

  return `
  <div class="page-head">
    <h1>Budgets — ${esc(monthLabel(ym))}</h1>
    <p>The household plan: ${money(budget)} a month across ${CATEGORIES.length} categories. Spent so far: ${money(spent)}. Change any number and save — the dashboard updates at once.</p>
  </div>
  <div class="grid two">
    <div class="card"><h2>Category budgets</h2>${rows}</div>
    <div class="card">
      <h2>How the plan is split</h2>
      <p class="hint">Housing takes the biggest share; groceries and transport come next. Every dollar has a job before the month starts.</p>
      <canvas class="chart" id="budgetDonut" role="img" aria-label="Donut chart of the budget split"></canvas>
      <div class="legend">
        <span><b>Total budget:</b> ${money(budget)} / month</span>
        <span><b>Spent:</b> ${money(spent)} (${Math.round((spent / budget) * 100)}%)</span>
        <span><b>Remaining:</b> ${money(budget - spent)}</span>
      </div>
      <h3 style="margin-top:18px">Three rules this household lives by</h3>
      <ol style="margin:0;padding-left:20px">
        <li>Pay yourself first — move savings on payday, before spending starts.</li>
        <li>Groceries get one big shop a week, not five small ones.</li>
        <li>Any category over budget two months running gets its number changed, not ignored.</li>
      </ol>
    </div>
  </div>`;
}

export function budgetsMount(root) {
  drawDonut(root.querySelector('#budgetDonut'), CATEGORIES.map((c) => ({
    name: c.name, color: c.color, value: state.budgets[c.id],
  })));
  root.querySelectorAll('[data-save-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = root.querySelector(`[data-budget-for="${btn.dataset.saveBudget}"]`);
      const v = Number(input.value);
      if (!Number.isFinite(v) || v < 0) return;
      setBudget(btn.dataset.saveBudget, v);
      window.dispatchEvent(new Event('hl:rerender'));
    });
  });
}

// ---------------- Goals ----------------
export function goalsView() {
  const savedTotal = state.goals.reduce((a, g) => a + g.saved, 0);
  const targetTotal = state.goals.reduce((a, g) => a + g.target, 0);
  const overall = targetTotal ? Math.round((savedTotal / targetTotal) * 100) : 0;
  const cards = state.goals.map((g) => {
    const pct = g.target ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
    const done = g.saved >= g.target;
    const monthsLeft = Math.max(0, Math.ceil((new Date(g.deadline + 'T12:00:00') - new Date()) / (1000 * 60 * 60 * 24 * 30)));
    return `<div class="goal">
      <div class="row-top"><span class="gname">${esc(g.name)}</span>
      <span class="gfig">${money(g.saved)} of ${money(g.target)}</span></div>
      <div class="meter" role="img" aria-label="${esc(g.name)} ${pct}% funded"><span style="width:${pct}%"></span></div>
      <div class="gmeta">${pct}% funded · ${done ? '<span class="pill ok">Fully funded ✓</span>' : `deadline ${g.deadline} · about ${monthsLeft} month${monthsLeft === 1 ? '' : 's'} left · ${money(Math.max(0, g.target - g.saved))} to go`}</div>
      <p class="gmeta" style="margin:6px 0 0">${esc(g.note)}</p>
      ${done ? '' : `<div class="actions">
        <input type="number" min="1" step="1" placeholder="Amount $" data-contrib-for="${g.id}" aria-label="Amount to add to ${esc(g.name)}">
        <button type="button" class="small" data-contrib="${g.id}">Add money</button>
      </div>`}
    </div>`;
  }).join('');

  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>${money(savedTotal)} saved toward ${money(targetTotal)} of goals — ${overall}% of the way there. Add money to any goal, or start a new one below.</p>
  </div>
  <div class="grid two">
    <div class="card"><h2>Your goals</h2>${cards}</div>
    <div class="card">
      <h2>Start a new goal</h2>
      <p class="hint">Give it a name, a target and a date. Small, regular contributions beat one big one.</p>
      <form id="addGoalForm">
        <div class="field"><label for="goalName">Goal name</label><input id="goalName" name="name" required maxlength="60" placeholder="e.g. New washing machine"></div>
        <div class="form-row">
          <div class="field"><label for="goalTarget">Target ($)</label><input id="goalTarget" name="target" type="number" min="1" step="1" required placeholder="800"></div>
          <div class="field"><label for="goalDeadline">Deadline</label><input id="goalDeadline" name="deadline" type="date" required value="2027-06-30"></div>
        </div>
        <div class="field"><label for="goalNote">Why it matters (optional)</label><input id="goalNote" name="note" maxlength="120" placeholder="What will this make possible?"></div>
        <button type="submit">Create goal</button>
      </form>
      <h3 style="margin-top:20px">A habit that works</h3>
      <p class="hint">This household moves $400 to savings on the 1st of every month — $250 to the emergency fund, $150 split between the other goals — before any other spending happens.</p>
    </div>
  </div>`;
}

export function goalsMount(root) {
  root.querySelectorAll('[data-contrib]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = root.querySelector(`[data-contrib-for="${btn.dataset.contrib}"]`);
      const v = Number(input.value);
      if (!Number.isFinite(v) || v <= 0) return;
      contributeToGoal(btn.dataset.contrib, v);
      window.dispatchEvent(new Event('hl:rerender'));
    });
  });
  const form = root.querySelector('#addGoalForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const target = Number(data.get('target'));
    if (!Number.isFinite(target) || target <= 0) return;
    addGoal({
      name: String(data.get('name')).trim(),
      target,
      deadline: String(data.get('deadline')),
      note: String(data.get('note') || '').trim(),
    });
    window.dispatchEvent(new Event('hl:rerender'));
  });
}

// ---------------- Reports ----------------
export function reportsView() {
  const trend = MONTHS.map((ym) => ({
    label: monthLabel(ym).split(' ')[0],
    income: monthIncome(ym),
    spent: monthSpending(ym),
  }));
  const ym = state.month;
  const spentByCat = spentByCategory(ym);
  const topCat = [...CATEGORIES].sort((a, b) => spentByCat[b.id] - spentByCat[a.id])[0];
  const rows = MONTHS.map((m) => {
    const inc = monthIncome(m);
    const sp = monthSpending(m);
    return `<tr><td>${esc(monthLabel(m))}</td><td class="num">${money(inc)}</td><td class="num">${money(sp)}</td><td class="num"><span class="${inc - sp >= 0 ? 'pos' : 'neg'}">${money(inc - sp)}</span></td><td class="num">${Math.round((sp / inc) * 100)}%</td></tr>`;
  }).join('');
  const avgSpent = Math.round(trend.reduce((a, m) => a + m.spent, 0) / trend.length);
  const bestMonth = [...trend].sort((a, b) => a.spent - b.spent)[0];

  return `
  <div class="page-head">
    <h1>Reports</h1>
    <p>Three months of the household's money, side by side. Spending is steady, income covers it, and the biggest category in ${esc(monthLabel(ym))} is ${esc(topCat.name)} at ${money(spentByCat[topCat.id])}.</p>
  </div>
  <div class="grid two">
    <div class="card">
      <h2>Income vs spending — Sep to Nov 2026</h2>
      <canvas class="chart" id="trendChart" role="img" aria-label="Line chart of income versus spending"></canvas>
      <p class="hint">Average monthly spending over the three months: ${money(avgSpent)}. The cheapest month was ${esc(bestMonth.label)} at ${money(bestMonth.spent)}.</p>
    </div>
    <div class="card">
      <h2>Month by month</h2>
      <table>
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Spent %</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <h3 style="margin-top:18px">What the numbers say</h3>
      <ul style="margin:0;padding-left:20px">
        <li>Groceries run about ${money(Math.round(spentByCat.groceries / 10) * 10)} a month in ${esc(monthLabel(ym))} — the weekly shop is the household's steadiest habit.</li>
        <li>Housing is fixed at ${money(1850)}; it never moves, so the budget never has to guess it.</li>
        <li>November's extra income — ${money(120)} from selling an old bike — went straight to the emergency fund.</li>
        <li>Every month ends in the black, which is how the goals keep growing.</li>
      </ul>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2>Income this month — ${esc(monthLabel(ym))}</h2>
    <table>
      <thead><tr><th>Source</th><th class="num">Amount</th></tr></thead>
      <tbody>${(state.income[ym] ?? []).map((r) => `<tr><td>${esc(r.source)}</td><td class="num"><span class="pos">${money(r.amount)}</span></td></tr>`).join('')}</tbody>
    </table>
    <p style="margin:12px 0 0"><a href="#/dashboard">Back to the dashboard →</a></p>
  </div>`;
}

export function reportsMount(root) {
  const trend = MONTHS.map((ym) => ({
    label: monthLabel(ym).split(' ')[0],
    income: monthIncome(ym),
    spent: monthSpending(ym),
  }));
  drawTrend(root.querySelector('#trendChart'), trend);
}
