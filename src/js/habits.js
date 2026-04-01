// ============================================================
// habits.js — Habits screen: render, toggle, add/edit/delete,
//             customizable category management
// ============================================================

import * as Data from './data.js';
import { showToast } from './nav.js';

let currentHabitsTab = 'all';
let _newHabitIcon    = '🙏';
let _newHabitCat     = 'spiritual';
let _editingHabitId  = null;
let _actionHabitId   = null;

// Colour palette cycled when adding new categories
const CAT_COLORS = [
  { color: '#7A5CB8', light: '#7A5CB818' },
  { color: '#C07845', light: '#C0784518' },
  { color: '#4A8CB0', light: '#4A8CB018' },
  { color: '#8C6A5A', light: '#8C6A5A18' },
  { color: '#5B6B8C', light: '#5B6B8C18' },
];

// ── Category tab rendering ───────────────────────────────────

export function renderHabitCatTabs() {
  const wrap = document.getElementById('habits-cat-tabs');
  if (!wrap) return;
  wrap.innerHTML = '';

  // ALL (permanent)
  const allBtn = document.createElement('button');
  allBtn.className = 'habits-cat-tab' + (currentHabitsTab === 'all' ? ' active' : '');
  allBtn.textContent = 'All';
  allBtn.onclick = () => switchHabitsTab('all', allBtn);
  wrap.appendChild(allBtn);

  // Dynamic categories
  Data.habitCategories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'habits-cat-tab' + (currentHabitsTab === cat.id ? ' active' : '');
    btn.innerHTML = `<span class="habits-cat-dot" style="background:${cat.color}"></span>${cat.label.split(' ')[0]}`;
    btn.onclick = () => switchHabitsTab(cat.id, btn);
    wrap.appendChild(btn);
  });

  // Edit button
  const editBtn = document.createElement('button');
  editBtn.className = 'habits-cat-edit-btn';
  editBtn.textContent = '✎';
  editBtn.title = 'Manage categories';
  editBtn.onclick = openHabitCatManager;
  wrap.appendChild(editBtn);
}

// ── Category selector (inside add/edit sheet) ────────────────

function renderHabitCatSelector() {
  const selector = document.getElementById('habit-cat-selector');
  if (!selector) return;
  selector.innerHTML = '';
  Data.habitCategories.forEach(cat => {
    const sel = cat.id === _newHabitCat;
    const opt = document.createElement('div');
    opt.className = 'habit-cat-option' + (sel ? ' selected' : '');
    opt.dataset.cat = cat.id;
    opt.style.borderColor = sel ? cat.color : 'var(--sand-light)';
    opt.style.background  = sel ? cat.light : 'transparent';
    opt.innerHTML = `
      <div class="habit-cat-option-dot" style="background:${cat.color}"></div>
      <div>
        <div class="habit-cat-option-label">${cat.icon} ${cat.label}</div>
      </div>
    `;
    opt.onclick = () => selectHabitCat(cat.id);
    selector.appendChild(opt);
  });
}

// ── Render habits list ───────────────────────────────────────

export function renderHabits() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  document.getElementById('habits-date-label').textContent = today;

  const visibleHabits = currentHabitsTab === 'all'
    ? Data.habits
    : Data.habits.filter(h => h.cat === currentHabitsTab);

  const done  = visibleHabits.filter(h => h.doneToday).length;
  const total = visibleHabits.length;

  document.getElementById('habits-progress-count').textContent = `${done} / ${total}`;
  document.getElementById('habits-progress-fill').style.width  = total
    ? `${Math.round(done / total * 100)}%`
    : '0%';

  const content = document.getElementById('habits-list-content');
  content.innerHTML = '';

  if (!total) {
    content.innerHTML = '<div class="no-results" style="padding:30px 20px">No habits here yet.<br>Tap + to add one.</div>';
    return;
  }

  const catsToShow = currentHabitsTab === 'all'
    ? Data.habitCategories.map(c => c.id)
    : [currentHabitsTab];

  catsToShow.forEach(catKey => {
    const cat       = Data.getHabitCat(catKey);
    const catHabits = Data.habits.filter(h => h.cat === catKey);
    if (!catHabits.length) return;

    const section = document.createElement('div');
    section.className = 'habit-section';

    const label = document.createElement('div');
    label.className = 'habit-section-label';
    label.style.color = cat.color;
    label.innerHTML = `
      <div class="habit-section-dot" style="background:${cat.color}"></div>
      ${cat.icon} ${cat.label.toUpperCase()}
    `;
    section.appendChild(label);

    catHabits.forEach(h => {
      const row = document.createElement('div');
      row.className = 'habit-row' + (h.doneToday ? ' done-row' : '');
      row.innerHTML = `
        <div class="habit-row-icon" style="background:${h.doneToday ? cat.color : cat.light}">
          <span style="filter:${h.doneToday ? 'brightness(10)' : 'none'}">${h.icon}</span>
        </div>
        <div class="habit-row-info">
          <div class="habit-row-name" style="${h.doneToday ? 'text-decoration:line-through;color:var(--text-soft)' : ''}">${h.name}</div>
          <div class="habit-row-streak">🔥 ${h.streak} day streak</div>
        </div>
        <div class="habit-row-check${h.doneToday ? ' done' : ''}">${h.doneToday ? '✓' : ''}</div>
        <div class="habit-row-menu">⋯</div>
      `;

      row.addEventListener('click', e => {
        if (e.target.classList.contains('habit-row-menu')) return;
        toggleHabitDone(h.id);
      });

      row.querySelector('.habit-row-menu').addEventListener('click', e => {
        e.stopPropagation();
        openHabitAction(h.id);
      });

      section.appendChild(row);
    });

    content.appendChild(section);
  });
}

// ── Toggle done ──────────────────────────────────────────────

function toggleHabitDone(id) {
  const h = Data.habits.find(x => x.id === id);
  if (!h) return;
  h.doneToday = !h.doneToday;
  h.streak    = h.doneToday ? h.streak + 1 : Math.max(0, h.streak - 1);
  renderHabits();
  Data.saveState();
}

// ── Category tab filter ──────────────────────────────────────

export function switchHabitsTab(tab, btn) {
  currentHabitsTab = tab;
  document.querySelectorAll('.habits-cat-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderHabits();
}

// ── Add / Edit sheet ─────────────────────────────────────────

export function openAddHabit(editId) {
  _editingHabitId = editId || null;
  const isEdit = !!editId;

  document.getElementById('add-habit-sheet-title').textContent = isEdit ? 'Edit Habit' : 'New Habit';
  document.getElementById('save-habit-btn').textContent         = isEdit ? 'SAVE CHANGES' : 'ADD HABIT';

  if (isEdit) {
    const h = Data.habits.find(x => x.id === editId);
    if (h) {
      document.getElementById('new-habit-name').value = h.name;
      _newHabitIcon = h.icon;
      _newHabitCat  = h.cat;
      document.querySelectorAll('#habit-icon-picker .icon-opt')
        .forEach(b => b.classList.toggle('selected', b.textContent.trim() === h.icon));
    }
  } else {
    document.getElementById('new-habit-name').value = '';
    _newHabitIcon = '🙏';
    _newHabitCat  = Data.habitCategories.length ? Data.habitCategories[0].id : 'spiritual';
    document.querySelectorAll('#habit-icon-picker .icon-opt')
      .forEach((b, i) => b.classList.toggle('selected', i === 0));
  }

  renderHabitCatSelector();
  document.getElementById('add-habit-overlay').classList.add('open');
  document.getElementById('add-habit-sheet').classList.add('open');
}

export function closeAddHabit() {
  document.getElementById('add-habit-overlay').classList.remove('open');
  document.getElementById('add-habit-sheet').classList.remove('open');
}

export function pickHabitIcon(icon, btn) {
  _newHabitIcon = icon;
  document.querySelectorAll('#habit-icon-picker .icon-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

export function selectHabitCat(cat) {
  _newHabitCat = cat;
  document.querySelectorAll('#habit-cat-selector .habit-cat-option').forEach(opt => {
    const c      = opt.dataset.cat;
    const catObj = Data.getHabitCat(c);
    const sel    = c === cat;
    opt.classList.toggle('selected', sel);
    opt.style.borderColor = sel ? catObj.color : 'var(--sand-light)';
    opt.style.background  = sel ? catObj.light : 'transparent';
  });
}

export function saveHabit() {
  const name = document.getElementById('new-habit-name').value.trim();
  if (!name) { showToast('Enter a habit name'); return; }

  if (_editingHabitId) {
    const h = Data.habits.find(x => x.id === _editingHabitId);
    if (h) { h.name = name; h.icon = _newHabitIcon; h.cat = _newHabitCat; }
    showToast('Habit updated ✅');
  } else {
    Data.habits.push({
      id: Data.nextHabitId(),
      name,
      icon: _newHabitIcon,
      cat:  _newHabitCat,
      streak: 0,
      doneToday: false,
    });
    showToast('Habit added! 🎯');
  }

  closeAddHabit();
  closeHabitAction();
  renderHabits();
  Data.saveState();
}

// ── Habit action sheet (edit / delete) ───────────────────────

function openHabitAction(id) {
  _actionHabitId = id;
  const h = Data.habits.find(x => x.id === id);
  if (!h) return;
  const cat = Data.getHabitCat(h.cat);

  document.getElementById('habit-action-icon').textContent      = h.icon;
  document.getElementById('habit-action-icon').style.background = cat.light;
  document.getElementById('habit-action-name').textContent      = h.name;

  document.getElementById('habit-action-overlay').classList.add('open');
  document.getElementById('habit-action-sheet').classList.add('open');
}

export function closeHabitAction() {
  document.getElementById('habit-action-overlay').classList.remove('open');
  document.getElementById('habit-action-sheet').classList.remove('open');
}

export function editHabitFromAction()   { closeHabitAction(); openAddHabit(_actionHabitId); }

export function deleteHabitFromAction() {
  const idx = Data.habits.findIndex(h => h.id === _actionHabitId);
  if (idx > -1) Data.habits.splice(idx, 1);
  closeHabitAction();
  renderHabits();
  Data.saveState();
  showToast('Habit deleted');
}

// ── Category manager ─────────────────────────────────────────

export function openHabitCatManager() {
  renderHabitCatManagerList();
  document.getElementById('new-habit-cat-name').value = '';
  document.getElementById('habit-cat-manager-overlay').classList.add('open');
  document.getElementById('habit-cat-manager-sheet').classList.add('open');
}

export function closeHabitCatManager() {
  document.getElementById('habit-cat-manager-overlay').classList.remove('open');
  document.getElementById('habit-cat-manager-sheet').classList.remove('open');
  // Reset active tab if its category was deleted
  if (currentHabitsTab !== 'all' && !Data.habitCategories.find(c => c.id === currentHabitsTab)) {
    currentHabitsTab = 'all';
  }
  renderHabitCatTabs();
  renderHabits();
}

function renderHabitCatManagerList() {
  const list = document.getElementById('habit-cat-manager-list');
  list.innerHTML = '';
  const onlyOne = Data.habitCategories.length === 1;
  Data.habitCategories.forEach(cat => {
    const count   = Data.habits.filter(h => h.cat === cat.id).length;
    const blocked = onlyOne || count > 0;
    const row     = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--sand-light)';
    row.innerHTML = `
      <div class="habit-cat-option-dot" style="background:${cat.color};flex-shrink:0"></div>
      <div style="flex:1;font-size:13px;font-weight:700;color:var(--text-dark)">${cat.icon} ${cat.label}</div>
      ${count ? `<span style="font-size:11px;color:var(--text-soft)">${count} habit${count === 1 ? '' : 's'}</span>` : ''}
      <button data-cid="${cat.id}" style="background:none;border:none;font-size:15px;color:${blocked ? 'var(--sand-light)' : 'var(--text-soft)'};cursor:${blocked ? 'default' : 'pointer'};padding:2px 4px" ${blocked ? 'disabled' : ''}>🗑</button>
    `;
    const delBtn = row.querySelector('[data-cid]');
    if (!blocked) delBtn.onclick = () => deleteHabitCatById(cat.id);
    list.appendChild(row);
  });
}

export function addHabitCat() {
  const input = document.getElementById('new-habit-cat-name');
  const name  = input.value.trim();
  if (!name) { showToast('Enter a category name'); return; }
  if (Data.habitCategories.find(c => c.label.toLowerCase() === name.toLowerCase())) {
    showToast('Category already exists'); return;
  }
  const { color, light } = CAT_COLORS[Data.habitCategories.length % CAT_COLORS.length];
  Data.habitCategories.push({ id: 'cat_' + Date.now(), label: name, icon: '📌', color, light });
  Data.saveState();
  input.value = '';
  renderHabitCatManagerList();
  showToast('Category added ✅');
}

function deleteHabitCatById(id) {
  const count = Data.habits.filter(h => h.cat === id).length;
  if (count > 0) {
    showToast(`Can't delete — ${count} habit${count === 1 ? '' : 's'} assigned`);
    return;
  }
  if (Data.habitCategories.length === 1) {
    showToast('Keep at least one category');
    return;
  }
  const idx = Data.habitCategories.findIndex(c => c.id === id);
  if (idx > -1) Data.habitCategories.splice(idx, 1);
  Data.saveState();
  renderHabitCatManagerList();
}
