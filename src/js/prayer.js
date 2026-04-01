// ============================================================
// prayer.js — Prayer status, prayer profiles, detail sheet,
//             add prayer, add profile, add category
// ============================================================

import * as Data from './data.js';
import { show, showToast } from './nav.js';

// ── Internal state ───────────────────────────────────────────

let currentPrayerStatus      = 'in-progress';
let currentPrayerGroupFilter = 'all';
let reorderMode              = false;
let dragCatIdx               = null;
let _newPrayerLinkedProfile  = null;
let _prayerGroupSel          = 'personal';
let _profileEmoji            = '🙏';
let _catIcon                 = '🌟';
let currentDetailIndex       = null;
let _undoState               = null; // { id, prevStatus }

// ── Helpers ──────────────────────────────────────────────────

function getCatById(id) {
  return Data.prayerCategories.find(c => c.id === id) || { name: id, icon: '🙏', color: '#9A8878' };
}

function isRecent(p) {
  return p.recentDate && (Date.now() - p.recentDate) < 48 * 3600000;
}

// ── Color legend ─────────────────────────────────────────────

export function openColorLegend() {
  document.getElementById('legend-overlay').classList.add('open');
  document.getElementById('color-legend-sheet').classList.add('open');
}

export function closeColorLegend() {
  document.getElementById('legend-overlay').classList.remove('open');
  document.getElementById('color-legend-sheet').classList.remove('open');
}

// ── Prayer status tabs ────────────────────────────────────────

export function switchPrayerStatus(status, btn) {
  _undoState = null;
  document.querySelectorAll('.prayer-status-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  currentPrayerStatus = status;
  renderPrayerStatus();
}

export function renderPrayerStatus() {
  const content = document.getElementById('prayer-status-content');
  content.innerHTML = '';

  // Update tab counts
  ['in-progress', 'answered', 'archived'].forEach(s => {
    const el = document.getElementById('count-' + s);
    if (el) el.textContent = Data.prayerRequests.filter(r => r.status === s).length;
  });

  const reqs = Data.prayerRequests.filter(r => r.status === currentPrayerStatus);
  if (!reqs.length) {
    content.innerHTML = '<div class="no-results">No prayers here yet.<br>Tap + to add one.</div>';
    return;
  }

  // Group by category
  const grouped = {};
  reqs.forEach(req => {
    const p     = req.profileIdx !== null ? Data.prayerProfiles[req.profileIdx] : null;
    const catId = p ? p.catId : 'personal';
    if (!grouped[catId]) grouped[catId] = [];
    grouped[catId].push(req);
  });

  Data.prayerCategories
    .map(c => c.id)
    .filter(id => grouped[id])
    .forEach(catId => {
      const items = grouped[catId];
      if (!items) return;
      const cat = getCatById(catId);

      const lbl = document.createElement('div');
      lbl.className = 'prayer-status-group-label';
      lbl.innerHTML = `<div class="group-dot" style="background:${cat.color}"></div>${cat.icon} ${cat.name.toUpperCase()}`;
      content.appendChild(lbl);

      const list = document.createElement('div');
      list.className = 'prayer-cards-list';
      items.forEach(req => list.appendChild(buildPrayerCard(req, cat.color)));
      content.appendChild(list);

      const gap = document.createElement('div');
      gap.style.height = '4px';
      content.appendChild(gap);
    });
}

function buildPrayerCard(req, groupColor) {
  const card    = document.createElement('div');
  card.className = 'prayer-card-item';

  const profile = req.profileIdx !== null ? Data.prayerProfiles[req.profileIdx] : null;
  const emoji   = profile ? profile.emoji : '🙏';
  const name    = profile ? profile.name  : 'Personal';
  const cat     = profile ? getCatById(profile.catId) : { name: 'personal', color: '#9A8878' };
  const color   = groupColor || cat.color || '#C8B99A';

  const answeredActive = req.status === 'answered' ? ' active' : '';
  const archiveActive  = req.status === 'archived'  ? ' active' : '';
  const answeredClick  = req.status !== 'answered'
    ? `onclick="App.changeReqStatus(${req.id},'answered',event)"` : '';
  const archiveClick   = req.status !== 'archived'
    ? `onclick="App.changeReqStatus(${req.id},'archived',event)"` : '';
  const undoBtn = (_undoState && _undoState.id === req.id)
    ? `<button class="pca-btn pca-undo" onclick="App.undoReqStatus(${req.id},event)">Undo</button>` : '';

  const actions = `
    <button class="pca-btn pca-answer${answeredActive}" ${answeredClick}>✓ ANSWERED</button>
    <button class="pca-btn pca-archive${archiveActive}" ${archiveClick}>ARCHIVE</button>
    ${undoBtn}
  `;

  card.innerHTML = `
    <div class="prayer-card-avatar" style="background:${color}22">${emoji}</div>
    <div class="prayer-card-body">
      <div>
        <span class="prayer-card-person">${name}</span>
        <span class="prayer-card-badge" style="background:${color}22;color:${color}">${cat.name}</span>
      </div>
      <div class="prayer-card-req">${req.text}</div>
      <div class="prayer-card-actions">${actions}<span class="pca-date">${req.date || ''}</span></div>
    </div>
  `;
  return card;
}

export function changeReqStatus(id, newStatus, e) {
  e && e.stopPropagation();
  const req = Data.prayerRequests.find(r => r.id === id);
  if (!req || req.status === newStatus) return;
  _undoState = { id, prevStatus: req.status };
  req.status = newStatus;
  renderPrayerStatus();
  Data.saveState();
  const msgs = { answered: 'Prayer answered! 🙌', archived: 'Archived.', 'in-progress': 'Restored 🙏' };
  showToast(msgs[newStatus] || 'Updated');
}

export function undoReqStatus(id, e) {
  e && e.stopPropagation();
  if (!_undoState || _undoState.id !== id) return;
  const req = Data.prayerRequests.find(r => r.id === id);
  if (!req) return;
  req.status = _undoState.prevStatus;
  _undoState = null;
  renderPrayerStatus();
  Data.saveState();
  showToast('Undone');
}

// ── Add prayer sheet ──────────────────────────────────────────

export function openNewPrayer() {
  const row = document.getElementById('prayer-profile-link-row');
  row.innerHTML = '';

  const noneBtn = document.createElement('button');
  noneBtn.className   = 'group-sel-btn selected';
  noneBtn.textContent = 'None';
  noneBtn.onclick = () => {
    row.querySelectorAll('.group-sel-btn').forEach(b => b.classList.remove('selected'));
    noneBtn.classList.add('selected');
    _newPrayerLinkedProfile = null;
  };
  row.appendChild(noneBtn);

  Data.prayerProfiles.forEach((p, i) => {
    const btn = document.createElement('button');
    btn.className   = 'group-sel-btn';
    btn.textContent = p.emoji + ' ' + p.name;
    btn.onclick = () => {
      row.querySelectorAll('.group-sel-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      _newPrayerLinkedProfile = i;
    };
    row.appendChild(btn);
  });

  _newPrayerLinkedProfile = null;
  document.getElementById('prayer-overlay').classList.add('open');
  document.getElementById('prayer-sheet').classList.add('open');
}

export function closePrayerSheet() {
  document.getElementById('prayer-overlay').classList.remove('open');
  document.getElementById('prayer-sheet').classList.remove('open');
}

export function savePrayerRequest() {
  const text = document.getElementById('new-prayer-req').value.trim();
  if (!text) return;
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  Data.prayerRequests.unshift({
    id: Data.nextPrayerReqId(),
    text,
    status: 'in-progress',
    profileIdx: _newPrayerLinkedProfile,
    date: today,
  });
  if (_newPrayerLinkedProfile !== null) {
    Data.prayerProfiles[_newPrayerLinkedProfile].recentDate = Date.now();
  }
  document.getElementById('new-prayer-req').value = '';
  closePrayerSheet();
  renderPrayerStatus();
  Data.saveState();
  showToast('Prayer added 🙏');
}

// ── Prayer profiles screen ────────────────────────────────────

export function goToProfiles() {
  show('prayer-profiles');
  renderGroupTabs();
  renderPrayerProfiles();
}

export function renderGroupTabs() {
  const tabs = document.getElementById('prayer-group-tabs');
  tabs.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.className   = 'group-chip' + (currentPrayerGroupFilter === 'all' ? ' active' : '');
  allBtn.textContent = 'All';
  allBtn.onclick = () => filterGroup('all', allBtn);
  tabs.appendChild(allBtn);

  Data.prayerCategories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className   = 'group-chip' + (cat.custom ? ' custom-chip' : '') + (currentPrayerGroupFilter === cat.id ? ' active' : '');
    btn.textContent = cat.icon + ' ' + cat.name;
    btn.onclick = () => filterGroup(cat.id, btn);
    tabs.appendChild(btn);
  });
}

function filterGroup(group, btn) {
  document.querySelectorAll('.group-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  currentPrayerGroupFilter = group;
  renderPrayerProfiles();
}

export function renderPrayerProfiles() {
  const container   = document.getElementById('prayer-groups-container');
  container.innerHTML = '';

  const catsToShow = currentPrayerGroupFilter === 'all'
    ? Data.prayerCategories
    : Data.prayerCategories.filter(c => c.id === currentPrayerGroupFilter);

  catsToShow.forEach(cat => {
    const profiles = Data.prayerProfiles.filter(p => p.catId === cat.id);
    if (!profiles.length) return;

    const section = document.createElement('div');
    section.className   = 'prayer-group-section';
    section.style.marginTop = '14px';

    const hdr = document.createElement('div');
    hdr.className = 'prayer-group-header';
    hdr.innerHTML = `<div>${cat.icon} ${cat.name.toUpperCase()} <span>${profiles.length}</span></div>`;
    section.appendChild(hdr);

    const scroll = document.createElement('div');
    scroll.className = 'prayer-avatars-scroll';

    profiles.forEach(p => {
      const idx         = Data.prayerProfiles.indexOf(p);
      const myReqs      = Data.prayerRequests.filter(r => r.profileIdx === idx);
      const allAnswered = myReqs.length && myReqs.every(r => r.status === 'answered' || r.status === 'archived');
      const recent      = isRecent(p);

      const wrap = document.createElement('div');
      wrap.className = 'prayer-avatar-wrap';
      wrap.onclick   = () => openPrayerDetail(idx);

      const av = document.createElement('div');
      av.className    = 'prayer-avatar' + (allAnswered ? ' answered-ring' : recent ? ' recent-ring' : '');
      av.style.background = cat.color + '25';
      av.innerHTML    = `<span style="font-size:20px">${p.emoji || p.name[0]}</span>`;

      if (recent) {
        const badge = document.createElement('div');
        badge.className   = 'recent-badge';
        badge.textContent = '✦';
        av.appendChild(badge);
      }

      const dot = document.createElement('div');
      dot.className = 'prayer-avatar-status ' + (allAnswered ? 'answered-dot' : 'in-progress');
      av.appendChild(dot);

      const nameEl = document.createElement('div');
      nameEl.className   = 'prayer-avatar-name';
      nameEl.textContent = p.name;

      wrap.appendChild(av);
      wrap.appendChild(nameEl);
      scroll.appendChild(wrap);
    });

    section.appendChild(scroll);
    container.appendChild(section);
  });
}

// ── Reorder categories ────────────────────────────────────────

export function toggleReorderMode() {
  reorderMode = !reorderMode;
  const btn     = document.getElementById('reorder-btn');
  const catList = document.getElementById('cat-reorder-list');
  const gc      = document.getElementById('prayer-groups-container');

  btn.textContent = reorderMode ? 'Done' : 'Reorder';
  btn.classList.toggle('active-btn', reorderMode);

  if (reorderMode) {
    catList.style.display       = 'flex';
    catList.style.flexDirection = 'column';
    gc.style.display            = 'none';
    renderReorderList();
  } else {
    catList.style.display = 'none';
    gc.style.display      = 'block';
    renderGroupTabs();
    renderPrayerProfiles();
  }
}

function renderReorderList() {
  const list = document.getElementById('cat-reorder-list');
  list.innerHTML = '';

  Data.prayerCategories.forEach((cat, i) => {
    const item = document.createElement('div');
    item.className  = 'cat-reorder-item';
    item.draggable  = true;
    item.dataset.idx = i;
    item.innerHTML  = `
      <span class="cat-drag-grip">⠿</span>
      <span style="font-size:17px">${cat.icon}</span>
      <span style="flex:1;font-size:13px;font-weight:700;color:var(--text-dark)">${cat.name}</span>
    `;

    item.addEventListener('dragstart', () => { dragCatIdx = i; });
    item.addEventListener('dragover',  e  => { e.preventDefault(); });
    item.addEventListener('drop', e => {
      e.preventDefault();
      const target = parseInt(item.dataset.idx);
      if (dragCatIdx === null || dragCatIdx === target) return;
      const [moved] = Data.prayerCategories.splice(dragCatIdx, 1);
      Data.prayerCategories.splice(target, 0, moved);
      dragCatIdx = null;
      renderReorderList();
      Data.saveState();
    });

    list.appendChild(item);
  });
}

// ── Prayer detail sheet ───────────────────────────────────────

function openPrayerDetail(idx) {
  currentDetailIndex = idx;
  const p   = Data.prayerProfiles[idx];
  const cat = getCatById(p.catId);

  const av = document.getElementById('detail-avatar');
  av.innerHTML       = `<span style="font-size:24px">${p.emoji || p.name[0]}</span>`;
  av.style.background = cat.color + '25';

  document.getElementById('detail-name').textContent  = p.name;
  document.getElementById('detail-group').textContent = cat.name.toUpperCase();

  renderDetailRequests(idx);
  document.getElementById('detail-overlay').classList.add('open');
  document.getElementById('prayer-detail-sheet').classList.add('open');
}

function renderDetailRequests(idx) {
  const container = document.getElementById('detail-requests');
  container.innerHTML = '';

  const reqs = Data.prayerRequests.filter(r => r.profileIdx === idx);
  if (!reqs.length) {
    container.innerHTML = '<div style="color:var(--text-soft);font-size:12px;padding:5px 0">No requests yet.</div>';
    return;
  }

  reqs.forEach(req => {
    const item = document.createElement('div');
    item.className = 'prayer-request-item' +
      (req.status === 'answered' ? ' answered-item' : req.status === 'archived' ? ' archived-item' : '');

    const statusLabel = req.status === 'answered' ? '✓ Answered' : req.status === 'archived' ? 'Archived' : 'In Progress';
    const actionBtns  = req.status === 'in-progress'
      ? `<span class="prayer-req-mark"        onclick="window.markDetailAnswered(${req.id})">✓</span>
         <span class="prayer-req-archive-btn" onclick="window.markDetailArchived(${req.id})">Archive</span>`
      : '';

    item.innerHTML = `
      <div class="prayer-request-text">${req.text}</div>
      <div class="prayer-request-meta">
        <span class="prayer-req-status ${req.status === 'answered' ? 'answered' : ''}">${statusLabel}</span>
        <div class="prayer-req-actions">${actionBtns}</div>
      </div>
    `;
    container.appendChild(item);
  });
}

export function markDetailAnswered(id) {
  const r = Data.prayerRequests.find(x => x.id === id);
  if (r) { r.status = 'answered'; renderDetailRequests(currentDetailIndex); renderPrayerProfiles(); Data.saveState(); }
  showToast('Prayer answered! 🙌');
}

export function markDetailArchived(id) {
  const r = Data.prayerRequests.find(x => x.id === id);
  if (r) { r.status = 'archived'; renderDetailRequests(currentDetailIndex); renderPrayerProfiles(); Data.saveState(); }
}

export function addDetailRequest() {
  const text = document.getElementById('detail-new-req').value.trim();
  if (!text || currentDetailIndex === null) return;
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  Data.prayerRequests.push({ id: Data.nextPrayerReqId(), text, status: 'in-progress', profileIdx: currentDetailIndex, date: today });
  Data.prayerProfiles[currentDetailIndex].recentDate = Date.now();
  renderDetailRequests(currentDetailIndex);
  renderPrayerProfiles();
  Data.saveState();
  document.getElementById('detail-new-req').value = '';
  showToast('Request added 🙏');
}

export function closePrayerDetail() {
  document.getElementById('detail-overlay').classList.remove('open');
  document.getElementById('prayer-detail-sheet').classList.remove('open');
}

// ── Add profile sheet ─────────────────────────────────────────

export function openNewProfile() {
  const sel = document.getElementById('profile-cat-selector');
  sel.innerHTML  = '';
  _prayerGroupSel = Data.prayerCategories[0].id;

  Data.prayerCategories.forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className   = 'group-sel-btn' + (i === 0 ? ' selected' : '');
    btn.textContent = cat.icon + ' ' + cat.name;
    btn.onclick = () => {
      sel.querySelectorAll('.group-sel-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      _prayerGroupSel = cat.id;
    };
    sel.appendChild(btn);
  });

  document.getElementById('profile-add-overlay').classList.add('open');
  document.getElementById('profile-add-sheet').classList.add('open');
}

export function closeNewProfile() {
  document.getElementById('profile-add-overlay').classList.remove('open');
  document.getElementById('profile-add-sheet').classList.remove('open');
}

export function pickProfileEmoji(emoji, el) {
  _profileEmoji = emoji;
  document.querySelectorAll('#profile-emoji-picker .icon-opt').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

export function saveProfile() {
  const name = document.getElementById('new-prayer-person').value.trim();
  const req  = document.getElementById('new-profile-req').value.trim();
  if (!name) return;

  const profileIdx = Data.prayerProfiles.length;
  Data.prayerProfiles.push({ name, emoji: _profileEmoji, catId: _prayerGroupSel, recentDate: req ? Date.now() : null });

  if (req) {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    Data.prayerRequests.push({ id: Data.nextPrayerReqId(), text: req, status: 'in-progress', profileIdx, date: today });
  }

  document.getElementById('new-prayer-person').value = '';
  document.getElementById('new-profile-req').value   = '';
  closeNewProfile();
  renderGroupTabs();
  renderPrayerProfiles();
  Data.saveState();
  showToast('Profile added 🙏');
}

// ── Add category sheet ────────────────────────────────────────

export function openNewCategory() {
  document.getElementById('cat-overlay').classList.add('open');
  document.getElementById('cat-sheet').classList.add('open');
}

export function closeNewCategory() {
  document.getElementById('cat-overlay').classList.remove('open');
  document.getElementById('cat-sheet').classList.remove('open');
}

export function pickCatIcon(icon, el) {
  _catIcon = icon;
  document.querySelectorAll('#cat-icon-picker .icon-opt').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

export function saveNewCategory() {
  const name = document.getElementById('new-cat-name').value.trim();
  if (!name) return;
  const id   = 'custom_' + Date.now();
  const COLS = ['#8B6FAB', '#5A8BA8', '#C47060', '#6A8B5A', '#A87040'];
  Data.prayerCategories.push({
    id, name, icon: _catIcon,
    color: COLS[Data.prayerCategories.filter(c => c.custom).length % COLS.length],
    custom: true,
  });
  document.getElementById('new-cat-name').value = '';
  closeNewCategory();
  Data.saveState();
  openNewProfile();
  showToast('Category created! ' + _catIcon);
}
