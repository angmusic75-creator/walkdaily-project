// ============================================================
// home.js — Streak ribbon (render, edit mode, drag/drop,
//            add/delete) + home screen habit list toggle
// ============================================================

import { streakData, streakIdCounter } from './data.js';
import * as Data from './data.js';
import { showToast } from './nav.js';

// ── Streak Ribbon ────────────────────────────────────────────

let streakEditMode  = false;
let _dragStreakId    = null;
let _streakIconSel  = '⭐';
let _dragSectionIdx = null;

const SECTION_LABELS = {
  verse:   'Verse of the Day',
  streaks: 'Streak Ribbon',
  mission: "Today's Mission",
  habits:  'Daily Habits',
};

export function renderStreakRibbon() {
  const row = document.getElementById('streak-row');
  row.innerHTML = '';

  Data.streakData.forEach(s => {
    const card = document.createElement('div');
    card.className = 'streak-card';
    card.dataset.id = s.id;
    card.innerHTML = `
      <div class="streak-num">${s.num}</div>
      <div class="streak-label">${s.label} ${s.icon}</div>
    `;

    if (streakEditMode) {
      // Red delete badge
      const badge = document.createElement('div');
      badge.className = 'streak-delete-badge';
      badge.textContent = '−';
      badge.onclick = e => { e.stopPropagation(); deleteStreak(s.id); };
      card.appendChild(badge);

      // Drag-to-reorder
      card.draggable = true;
      card.style.cursor = 'grab';

      card.addEventListener('dragstart', () => {
        _dragStreakId = s.id;
        card.classList.add('dragging');
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        document.querySelectorAll('.streak-card').forEach(c => c.classList.remove('drag-over'));
      });

      card.addEventListener('dragover', e => {
        e.preventDefault();
        card.classList.add('drag-over');
      });

      card.addEventListener('dragleave', () => card.classList.remove('drag-over'));

      card.addEventListener('drop', e => {
        e.preventDefault();
        card.classList.remove('drag-over');
        if (!_dragStreakId || _dragStreakId === s.id) return;

        const fromIdx = Data.streakData.findIndex(x => x.id === _dragStreakId);
        const toIdx   = Data.streakData.findIndex(x => x.id === s.id);
        const [moved] = Data.streakData.splice(fromIdx, 1);
        Data.streakData.splice(toIdx, 0, moved);

        _dragStreakId = null;
        renderStreakRibbon();
        Data.saveState();
      });
    }

    row.appendChild(card);
  });

  // + add card — only visible in edit mode
  if (streakEditMode) {
    const addCard = document.createElement('div');
    addCard.className = 'streak-card add-card';
    addCard.innerHTML = `<span style="font-size:20px;color:var(--green)">+</span>`;
    addCard.onclick = openAddStreak;
    row.appendChild(addCard);
  }

  // Edit / Done card — always at the end
  const editCard = document.createElement('div');
  editCard.className = 'streak-card edit-card';
  editCard.style.opacity = streakEditMode ? '1' : '0.65';
  editCard.innerHTML = streakEditMode
    ? `<span style="font-size:13px;font-weight:700;color:var(--green)">Done</span>`
    : `<span style="font-size:11px">✏️</span>
       <span style="font-size:8px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--text-soft)">Edit</span>`;
  editCard.onclick = toggleStreakEditMode;
  row.appendChild(editCard);
}

function toggleStreakEditMode() {
  streakEditMode = !streakEditMode;
  renderStreakRibbon();
}

function deleteStreak(id) {
  const idx = Data.streakData.findIndex(s => s.id === id);
  if (idx > -1) Data.streakData.splice(idx, 1);
  renderStreakRibbon();
  Data.saveState();
}

export function openAddStreak() {
  document.getElementById('new-streak-label').value = '';
  _streakIconSel = '⭐';
  document.querySelectorAll('#streak-icon-picker .icon-opt')
    .forEach((b, i) => b.classList.toggle('selected', i === 0));
  document.getElementById('streak-overlay').classList.add('open');
  document.getElementById('streak-sheet').classList.add('open');
}

export function closeAddStreak() {
  document.getElementById('streak-overlay').classList.remove('open');
  document.getElementById('streak-sheet').classList.remove('open');
}

export function pickStreakIcon(icon, el) {
  _streakIconSel = icon;
  document.querySelectorAll('#streak-icon-picker .icon-opt')
    .forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

export function saveStreak() {
  const label = document.getElementById('new-streak-label').value.trim();
  if (!label) return;
  Data.streakData.push({ id: Data.nextStreakId(), num: 0, label, icon: _streakIconSel });
  document.getElementById('new-streak-label').value = '';
  closeAddStreak();
  renderStreakRibbon();
  Data.saveState();
  showToast('Streak added! ' + _streakIconSel);
}

// ── Home Habits Preview ──────────────────────────────────────

/**
 * Simple toggle for the static habit items on the home screen.
 * (Full habit management lives in habits.js)
 */
export function toggleHabit(el) {
  if (el.dataset.animating) return;
  el.dataset.animating = '1';

  const isDone = !el.classList.contains('completed');

  // Fade out quickly
  el.style.transition = 'opacity 0.12s ease';
  el.style.opacity = '0';

  setTimeout(() => {
    // Toggle visual state
    const check    = el.querySelector('.habit-check');
    const iconWrap = el.querySelector('.habit-icon-wrap');
    el.classList.toggle('completed', isDone);
    check.classList.toggle('done', isDone);
    iconWrap.classList.toggle('done', isDone);

    // Reorder in DOM — completed sink to bottom, uncompleted float to top
    const list = el.parentElement;
    if (isDone) {
      list.appendChild(el);
    } else {
      const firstDone = list.querySelector('.habit-item.completed');
      firstDone ? list.insertBefore(el, firstDone) : list.prepend(el);
    }

    // Fade back in to target opacity
    el.style.transition = 'opacity 0.22s ease';
    el.style.opacity = isDone ? '0.55' : '1';

    setTimeout(() => {
      el.style.transition = '';
      el.style.opacity = '';
      delete el.dataset.animating;
    }, 220);
  }, 120);
}

// ── Home section reorder ──────────────────────────────────────

/** Apply the saved section order by re-appending sections in order. */
export function applyHomeSectionOrder() {
  const container = document.getElementById('home-sections');
  if (!container) return;
  Data.homeSectionOrder.forEach(key => {
    const el = container.querySelector(`[data-section="${key}"]`);
    if (el) container.appendChild(el);
  });
}

export function openSectionReorder() {
  renderSectionReorderList();
  document.getElementById('section-reorder-overlay').classList.add('open');
  document.getElementById('section-reorder-sheet').classList.add('open');
}

export function closeSectionReorder() {
  document.getElementById('section-reorder-overlay').classList.remove('open');
  document.getElementById('section-reorder-sheet').classList.remove('open');
  applyHomeSectionOrder();
}

function renderSectionReorderList() {
  const list = document.getElementById('section-reorder-list');
  list.innerHTML = '';
  Data.homeSectionOrder.forEach((key, i) => {
    const item = document.createElement('div');
    item.className = 'cat-reorder-item';
    item.draggable = true;
    item.dataset.idx = i;
    item.innerHTML = `
      <span class="cat-drag-grip">⠿</span>
      <span style="flex:1;font-size:13px;font-weight:700;color:var(--text-dark)">${SECTION_LABELS[key] || key}</span>
    `;
    item.addEventListener('dragstart', () => { _dragSectionIdx = i; });
    item.addEventListener('dragover',  e => { e.preventDefault(); });
    item.addEventListener('drop', e => {
      e.preventDefault();
      const target = parseInt(item.dataset.idx);
      if (_dragSectionIdx === null || _dragSectionIdx === target) return;
      const [moved] = Data.homeSectionOrder.splice(_dragSectionIdx, 1);
      Data.homeSectionOrder.splice(target, 0, moved);
      _dragSectionIdx = null;
      Data.saveState();
      renderSectionReorderList();
    });
    list.appendChild(item);
  });
}
