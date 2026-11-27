// HomeLedger app: hash routes, state in localStorage, every control live.
// Routes: #/ dashboard, #/ledger, #/budgets. window.__shotReady tells a
// screenshot script when the page has finished rendering.
import {
  blankState,
  loadState,
  money,
  nextId,
  saveState,
  seedSample,
  shiftMonth,
  todayStr,
} from './data.js';
import { paintDashboard, viewBudgets, viewDashboard, viewLedger } from './views.js';

const app = document.getElementById('app');

let state = loadState();
if (!state) state = seedSample();

let month = todayStr().slice(0, 7);
let filters = { month: 'all', category: 'all', type: 'all' };
let editingId = null;

function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route);
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const ledgerMatch = hash.startsWith('#/ledger');
  const budgetsMatch = hash.startsWith('#/budgets');
  if (ledgerMatch) {
    setActiveNav('ledger');
    const editing = editingId ? state.entries.find((e) => e.id === editingId) || null : null;
    app.innerHTML = viewLedger(state, filters, editing);
    wireLedger();
    document.title = 'Ledger | HomeLedger';
  } else if (budgetsMatch) {
    setActiveNav('budgets');
    app.innerHTML = viewBudgets(state, month);
    wireBudgets();
    document.title = 'Budgets | HomeLedger';
  } else {
    setActiveNav('dashboard');
    app.innerHTML = viewDashboard(state, month);
    paintDashboard(state, month);
    wireDashboard();
    document.title = 'Dashboard | HomeLedger';
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireDashboard() {
  app.querySelectorAll('[data-month-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      month = shiftMonth(month, Number(btn.dataset.monthShift));
      render();
    });
  });
  const sampleBtn = document.getElementById('load-sample');
  if (sampleBtn) {
    sampleBtn.addEventListener('click', () => {
      state = seedSample();
      month = todayStr().slice(0, 7);
      render();
    });
  }
  const clearBtn = document.getElementById('clear-all');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!window.confirm('Clear every entry and reset budgets to the defaults?')) return;
      state = blankState();
      saveState(state);
      render();
    });
  }
}

function wireBudgets() {
  app.querySelectorAll('[data-month-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      month = shiftMonth(month, Number(btn.dataset.monthShift));
      render();
    });
  });
  app.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Number(input.value);
      if (!Number.isFinite(value) || value < 0) {
        input.value = state.budgets[input.dataset.budget] ?? 0;
        return;
      }
      state.budgets[input.dataset.budget] = Math.round(value * 100) / 100;
      saveState(state);
      render();
    });
  });
}

function wireLedger() {
  const form = document.getElementById('entry-form');
  const errorBox = document.getElementById('form-error');
  const dateInput = document.getElementById('f-date');
  if (!editingId && dateInput && !dateInput.value) dateInput.value = todayStr();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const type = document.getElementById('f-type').value;
    const category = document.getElementById('f-category').value;
    const amount = Number(document.getElementById('f-amount').value);
    const date = document.getElementById('f-date').value;
    const note = document.getElementById('f-note').value.trim();
    const id = document.getElementById('f-id').value;
    if (!Number.isFinite(amount) || amount <= 0) {
      errorBox.hidden = false;
      errorBox.textContent = 'Enter an amount greater than $0.';
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errorBox.hidden = false;
      errorBox.textContent = 'Pick a valid date.';
      return;
    }
    if (id) {
      const entry = state.entries.find((e) => e.id === id);
      if (entry) Object.assign(entry, { type, category, amount, date, note });
      editingId = null;
    } else {
      state.entries.push({ id: nextId(), type, category, amount, date, note });
    }
    saveState(state);
    render();
  });

  const cancel = document.getElementById('cancel-edit');
  if (cancel) {
    cancel.addEventListener('click', () => {
      editingId = null;
      render();
    });
  }

  app.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingId = btn.dataset.edit;
      render();
      document.getElementById('entry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  app.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const entry = state.entries.find((e) => e.id === btn.dataset.delete);
      if (!entry) return;
      if (!window.confirm(`Delete this ${entry.type} of ${money(entry.amount)} (${entry.category})?`)) return;
      state.entries = state.entries.filter((e) => e.id !== entry.id);
      if (editingId === entry.id) editingId = null;
      saveState(state);
      render();
    });
  });

  const bindFilter = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => { filters[key] = el.value; render(); });
  };
  bindFilter('flt-month', 'month');
  bindFilter('flt-category', 'category');
  bindFilter('flt-type', 'type');
}

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if ((location.hash || '#/') === '#/') paintDashboard(state, month);
  }, 150);
});

render();
