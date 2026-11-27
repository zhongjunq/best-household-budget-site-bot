// Views: pure HTML strings for each route. main.js inserts them and wires the
// controls; charts are painted after insert by paintDashboard().
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  categoryColor,
  entriesInMonth,
  lastMonths,
  money,
  monthKey,
  monthLabel,
  shiftMonth,
  spentByCategory,
  sumBy,
} from './data.js';
import { drawBars, drawDonut } from './charts.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function monthBar(month, title) {
  return `
  <div class="month-bar">
    <h1>${esc(title)}</h1>
    <button class="btn small" data-month-shift="-1" type="button">← ${esc(monthLabel(shiftMonth(month, -1)))}</button>
    <strong>${esc(monthLabel(month))}</strong>
    <button class="btn small" data-month-shift="1" type="button">${esc(monthLabel(shiftMonth(month, 1)))} →</button>
  </div>`;
}

export function viewDashboard(state, month) {
  const entries = entriesInMonth(state.entries, month);
  const income = sumBy(entries, 'income');
  const expense = sumBy(entries, 'expense');
  const balance = income - expense;
  const rate = income > 0 ? Math.round((balance / income) * 100) : 0;
  const spent = spentByCategory(entries);
  const over = EXPENSE_CATEGORIES.filter((c) => (state.budgets[c.name] ?? 0) > 0 && (spent[c.name] || 0) > state.budgets[c.name]);

  const recent = [...state.entries].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

  return `
  ${monthBar(month, 'Dashboard')}
  <div class="grid three">
    <section class="card stat income"><div class="label">Income</div><div class="value">${money(income)}</div><div class="note">${entries.filter((e) => e.type === 'income').length} payments in ${esc(monthLabel(month))}</div></section>
    <section class="card stat expense"><div class="label">Spending</div><div class="value">${money(expense)}</div><div class="note">${entries.filter((e) => e.type === 'expense').length} expenses in ${esc(monthLabel(month))}</div></section>
    <section class="card stat balance ${balance >= 0 ? 'good' : 'bad'}"><div class="label">Left over</div><div class="value">${money(balance)}</div><div class="note">${rate >= 0 ? `Saving ${rate}% of income` : 'Spending more than income'}</div></section>
  </div>
  ${over.length
    ? `<div class="alert"><strong>Over budget:</strong> ${over.map((c) => `${esc(c.name)} (${money(spent[c.name])} of ${money(state.budgets[c.name])})`).join(', ')}. <a href="#/budgets">Review budgets →</a></div>`
    : `<div class="alert good"><strong>On track.</strong> Every category is inside its monthly budget for ${esc(monthLabel(month))}.</div>`}
  <div class="grid two">
    <section class="card">
      <h2>Where the money went <span class="sub">— ${esc(monthLabel(month))}</span></h2>
      <div class="chart-wrap"><canvas id="donut" aria-label="Spending by category"></canvas></div>
      <ul class="legend" id="donut-legend"></ul>
    </section>
    <section class="card">
      <h2>Income vs spending <span class="sub">— last 6 months</span></h2>
      <div class="chart-wrap"><canvas id="bars" aria-label="Monthly income and spending"></canvas></div>
      <p class="chart-note">Green is money in, red is money out. A month with no entries shows no bars.</p>
    </section>
  </div>
  <section class="card">
    <h2>Recent entries</h2>
    ${recent.length ? recentTable(recent) : '<p class="empty">No entries yet. <a href="#/ledger">Add the first one →</a></p>'}
    <p><a class="btn" href="#/ledger">See the full ledger →</a></p>
  </section>
  <section class="card callout">
    <p><strong>Your data lives in this browser.</strong> Nothing is uploaded anywhere. Use the sample household to explore, or start from empty.</p>
    <span>
      <button class="btn" id="load-sample" type="button">Load sample data</button>
      <button class="btn danger" id="clear-all" type="button">Clear all data</button>
    </span>
  </section>`;
}

function recentTable(entries) {
  const rows = entries.map((e) => `
    <tr>
      <td>${esc(e.date)}</td>
      <td><span class="pill"><span class="dot" style="background:${categoryColor(e.type, e.category)}"></span>${esc(e.category)}</span>${e.note ? `<div class="note">${esc(e.note)}</div>` : ''}</td>
      <td class="num ${e.type === 'income' ? 'amt-in' : 'amt-out'}">${e.type === 'income' ? '+' : '−'}${money(e.amount)}</td>
    </tr>`).join('');
  return `<div class="table-scroll"><table class="ledger"><thead><tr><th>Date</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function paintDashboard(state, month) {
  const entries = entriesInMonth(state.entries, month);
  const spent = spentByCategory(entries);
  const slices = EXPENSE_CATEGORIES
    .map((c) => ({ label: c.name, value: spent[c.name] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, slices);
  const legend = document.getElementById('donut-legend');
  if (legend) {
    legend.innerHTML = slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)} <span class="amt">${money(s.value)}</span></li>`).join('') || '<li>No spending this month yet.</li>';
  }
  const bars = document.getElementById('bars');
  if (bars) {
    const months = lastMonths(month, 6).map((key) => {
      const mEntries = entriesInMonth(state.entries, key);
      const d = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1);
      return {
        key,
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        income: sumBy(mEntries, 'income'),
        expense: sumBy(mEntries, 'expense'),
      };
    });
    drawBars(bars, months);
  }
}

export function viewLedger(state, filters, editing) {
  const months = [...new Set(state.entries.map((e) => monthKey(e.date)))].sort().reverse();
  const allMonths = months.length ? months : [filters.month];
  let list = [...state.entries].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (filters.month !== 'all') list = list.filter((e) => monthKey(e.date) === filters.month);
  if (filters.category !== 'all') list = list.filter((e) => e.category === filters.category);
  if (filters.type !== 'all') list = list.filter((e) => e.type === filters.type);
  const totalIn = sumBy(list, 'income');
  const totalOut = sumBy(list, 'expense');
  const cats = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => c.name);
  const uniqueCats = [...new Set(cats)];

  const rows = list.map((e) => `
    <tr>
      <td>${esc(e.date)}</td>
      <td><span class="pill"><span class="dot" style="background:${categoryColor(e.type, e.category)}"></span>${esc(e.category)}</span>${e.note ? `<div class="note">${esc(e.note)}</div>` : ''}</td>
      <td>${e.type === 'income' ? 'Income' : 'Expense'}</td>
      <td class="num ${e.type === 'income' ? 'amt-in' : 'amt-out'}">${e.type === 'income' ? '+' : '−'}${money(e.amount)}</td>
      <td class="row-actions"><button class="btn small" data-edit="${e.id}" type="button">Edit</button><button class="btn small danger" data-delete="${e.id}" type="button">Delete</button></td>
    </tr>`).join('');

  return `
  <div class="month-bar"><h1>Ledger</h1><span class="hint">${list.length} entries · in ${money(totalIn)} · out ${money(totalOut)} · net ${money(totalIn - totalOut)}</span></div>
  <section class="card">
    <h2>${editing ? 'Edit entry' : 'Add an entry'}</h2>
    <form id="entry-form">
      <input type="hidden" id="f-id" value="${editing ? esc(editing.id) : ''}">
      <div class="form-row">
        <div class="field"><label for="f-type">Type</label>
          <select id="f-type"><option value="expense" ${!editing || editing.type === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option></select></div>
        <div class="field"><label for="f-category">Category</label>
          <select id="f-category">${uniqueCats.map((c) => `<option ${editing && editing.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="f-amount">Amount ($)</label>
          <input id="f-amount" type="number" min="0.01" step="0.01" inputmode="decimal" required value="${editing ? esc(editing.amount) : ''}" placeholder="0.00"></div>
        <div class="field"><label for="f-date">Date</label>
          <input id="f-date" type="date" required value="${editing ? esc(editing.date) : ''}"></div>
      </div>
      <div class="field"><label for="f-note">Note (optional)</label>
        <input id="f-note" type="text" maxlength="120" value="${editing ? esc(editing.note || '') : ''}" placeholder="e.g. Weekly shop — supermarket"></div>
      <p class="error" id="form-error" hidden></p>
      <div class="form-actions">
        <button class="btn primary" type="submit">${editing ? 'Save changes' : 'Add entry'}</button>
        ${editing ? '<button class="btn" id="cancel-edit" type="button">Cancel</button>' : ''}
        <span class="spacer"></span>
        <span class="hint">Saved in this browser only.</span>
      </div>
    </form>
  </section>
  <section class="card">
    <h2>All entries</h2>
    <div class="toolbar">
      <div class="field"><label for="flt-month">Month</label>
        <select id="flt-month"><option value="all">All months</option>${allMonths.map((m) => `<option value="${m}" ${filters.month === m ? 'selected' : ''}>${esc(monthLabel(m))}</option>`).join('')}</select></div>
      <div class="field"><label for="flt-category">Category</label>
        <select id="flt-category"><option value="all">All categories</option>${uniqueCats.map((c) => `<option ${filters.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label for="flt-type">Type</label>
        <select id="flt-type"><option value="all">Income + expenses</option><option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income only</option><option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Expenses only</option></select></div>
    </div>
    ${list.length ? `<div class="table-scroll"><table class="ledger"><thead><tr><th>Date</th><th>Category</th><th>Type</th><th class="num">Amount</th><th></th></tr></thead><tbody>${rows}</tbody>
    <tfoot><tr class="total"><td colspan="3">Net for this filter</td><td class="num">${money(totalIn - totalOut)}</td><td></td></tr></tfoot></table></div>`
      : '<p class="empty">Nothing matches these filters. Try clearing a filter, or add an entry above.</p>'}
  </section>`;
}

export function viewBudgets(state, month) {
  const entries = entriesInMonth(state.entries, month);
  const spent = spentByCategory(entries);
  const rows = EXPENSE_CATEGORIES.map((c) => {
    const limit = state.budgets[c.name] ?? 0;
    const used = spent[c.name] || 0;
    const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
    const left = limit - used;
    const status = limit > 0 && used > limit ? 'over' : pct >= 80 ? 'warn' : 'ok';
    const badge = status === 'over' ? '<span class="badge over">Over budget</span>'
      : status === 'warn' ? '<span class="badge warn">Almost there</span>'
      : '<span class="badge ok">On track</span>';
    return `
    <div class="budget-row">
      <div class="budget-head">
        <span class="name"><span class="dot" style="display:inline-block;width:.7rem;height:.7rem;border-radius:50%;background:${c.color}"></span> ${esc(c.name)}</span>
        ${badge}
        <span class="nums"><b>${money(used)}</b> of ${money(limit)} · ${left >= 0 ? `${money(left)} left` : `${money(-left)} over`}</span>
      </div>
      <div class="bar ${status}" role="progressbar" aria-valuenow="${Math.min(pct, 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(c.name)} budget used"><span style="width:${Math.min(pct, 100)}%"></span></div>
      <div class="form-row" style="margin-top:.5rem">
        <div class="field" style="margin-bottom:0"><label for="budget-${esc(c.name)}">Monthly limit ($)</label>
          <input id="budget-${esc(c.name)}" type="number" min="0" step="1" inputmode="decimal" data-budget="${esc(c.name)}" value="${limit}"></div>
      </div>
    </div>`;
  }).join('');

  const totalLimit = EXPENSE_CATEGORIES.reduce((s, c) => s + (state.budgets[c.name] ?? 0), 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);

  return `
  ${monthBar(month, 'Budgets')}
  <div class="grid three">
    <section class="card stat"><div class="label">Total budget</div><div class="value">${money(totalLimit)}</div><div class="note">Across ${EXPENSE_CATEGORIES.length} categories</div></section>
    <section class="card stat expense"><div class="label">Spent in ${esc(monthLabel(month))}</div><div class="value">${money(totalSpent)}</div><div class="note">${totalLimit > 0 ? `${Math.round((totalSpent / totalLimit) * 100)}% of the total budget` : ''}</div></section>
    <section class="card stat ${totalLimit - totalSpent >= 0 ? 'good' : 'bad'}"><div class="label">Budget left</div><div class="value">${money(totalLimit - totalSpent)}</div><div class="note">${totalLimit - totalSpent >= 0 ? 'Inside the plan' : 'Over the plan'}</div></section>
  </div>
  <section class="card">
    <h2>Monthly limits <span class="sub">— change a number and it saves at once</span></h2>
    ${rows}
    <p class="hint" style="margin-top:.75rem">Limits apply to every month. Spending is counted from the ledger for the month shown above.</p>
  </section>`;
}
