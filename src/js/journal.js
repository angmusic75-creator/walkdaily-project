// ============================================================
// journal.js — Journal list, editor, tag system, photo upload
// ============================================================

import * as Data from './data.js';
import { show, showToast } from './nav.js';

// ── Internal state ───────────────────────────────────────────

let currentJFolder        = 'bible';
let currentTagFilter      = 'all';
let selectedJFolder       = 'bible';
let selectedEditorFolder  = 'bible';
let uploadedPhotoDataUrl  = null;
let editingEntryId        = null;
let _editorSelectedTagIds = new Set();
let _tagManagerColor      = '#C47060';

// Drawing state
let isDrawing  = false;
let drawMode   = false;
let drawColor  = '#3A3028';
let drawSize   = 2;
let drawEraser = false;
let lastX = 0, lastY = 0;
let canvasCtx  = null;

const TAG_PALETTE_COLORS = [
  '#C47060','#A08050','#5B8C6A','#6B7B3A','#6A7FA8',
  '#9B6FAB','#C8A45A','#A08878','#E07B54','#4A8FA8',
  '#8B6FAB','#7A9E50','#C45080','#5A7EA8','#A86050',
];

// ── Helpers ──────────────────────────────────────────────────

function getEntryTags(e) {
  if (e.tags) return e.tags;
  if (e.tag)  return [e.tag];
  return [];
}

function firstFolderId() {
  return Data.customFolders[0]?.id || 'bible';
}

/** Render a folder selector into a container, calling onSelect(id) on pick. */
function renderFolderSelector(containerId, selected, onSelect) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  Data.customFolders.forEach(f => {
    const btn = document.createElement('button');
    btn.className = 'folder-sel-btn' + (f.id === selected ? ' selected' : '');
    btn.textContent = f.label;
    btn.onclick = () => {
      container.querySelectorAll('.folder-sel-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      onSelect(f.id);
    };
    container.appendChild(btn);
  });
}

// ── Tag filter bar ────────────────────────────────────────────

function renderTagFilterBar() {
  const row = document.getElementById('tag-filter-row');
  row.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.className = 'tag-filter-chip' + (currentTagFilter === 'all' ? ' active' : '');
  allBtn.style.borderColor = '#9A8878';
  allBtn.style.color       = currentTagFilter === 'all' ? 'white' : '#9A8878';
  if (currentTagFilter === 'all') allBtn.style.background = '#9A8878';
  allBtn.textContent = 'All';
  allBtn.onclick = () => filterByTag('all');
  row.appendChild(allBtn);

  Data.customTags.forEach(tag => {
    const btn = document.createElement('button');
    btn.className    = 'tag-filter-chip' + (currentTagFilter === tag.id ? ' active' : '');
    btn.style.borderColor = tag.color;
    btn.style.color       = currentTagFilter === tag.id ? 'white' : tag.color;
    if (currentTagFilter === tag.id) btn.style.background = tag.color;
    btn.textContent = tag.name;
    btn.onclick = () => filterByTag(tag.id);
    row.appendChild(btn);
  });
}

function filterByTag(tagId) {
  currentTagFilter = tagId;
  const tabArea = document.getElementById('journal-tab-area');
  if (tabArea) tabArea.style.display = tagId === 'all' ? 'block' : 'none';
  renderJournal();
}

// ── Journal tabs ──────────────────────────────────────────────

export function renderJournalTabs() {
  const row = document.getElementById('journal-tabs-row');
  if (!row) return;
  row.innerHTML = '';
  Data.customFolders.forEach(f => {
    const btn = document.createElement('button');
    btn.className = 'journal-tab' + (currentJFolder === f.id ? ' active' : '');
    btn.textContent = f.label;
    btn.onclick = () => {
      currentJFolder = f.id;
      if (currentTagFilter === 'all') renderJournal();
      else {
        row.querySelectorAll('.journal-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      }
    };
    row.appendChild(btn);
  });
}

// ── Journal list ──────────────────────────────────────────────

export function renderJournal() {
  // Guard: ensure currentJFolder is still a valid folder
  if (!Data.customFolders.find(f => f.id === currentJFolder)) {
    currentJFolder = firstFolderId();
  }
  renderJournalTabs();
  renderTagFilterBar();
  const content = document.getElementById('journal-content');
  content.innerHTML = '';

  if (currentTagFilter === 'all') {
    const entries = Data.journalEntries.filter(e => e.folder === currentJFolder);
    if (!entries.length) {
      content.innerHTML = '<div class="no-results">No entries yet. Tap + to add one.</div>';
      return;
    }
    const list = document.createElement('div');
    list.className = 'journal-entries';
    entries.forEach(e => list.appendChild(buildEntryCard(e)));
    content.appendChild(list);
  } else {
    let found = false;
    Data.customFolders.forEach(f => {
      const entries = Data.journalEntries.filter(e =>
        e.folder === f.id && getEntryTags(e).some(t => t.id === currentTagFilter)
      );
      if (!entries.length) return;
      found = true;

      const lbl = document.createElement('div');
      lbl.className = 'journal-folder-group-label';
      lbl.innerHTML = `${f.label} <span style="color:var(--sand)">(${entries.length})</span>`;
      content.appendChild(lbl);

      const list = document.createElement('div');
      list.className = 'journal-entries';
      entries.forEach(e => list.appendChild(buildEntryCard(e)));
      content.appendChild(list);
    });
    if (!found) content.innerHTML = '<div class="no-results">No entries with this tag yet.</div>';
  }
}

function buildEntryCard(e) {
  const card = document.createElement('div');
  card.className    = 'journal-entry';
  card.style.cursor = 'pointer';

  const entryTags  = getEntryTags(e);
  const tagsHtml   = entryTags.map(t => `<span class="entry-ctag" style="background:${t.color}">${t.name}</span>`).join('');
  const photoHtml  = e.photo ? `<img class="entry-photo" src="${e.photo}" alt="notes">` : '';
  const previewText = e.richBody ? e.richBody.replace(/<[^>]*>/g, '').trim() : (e.body || '');
  const bodyHtml   = `<div class="entry-preview">${previewText.substring(0, 120)}${previewText.length > 120 ? '...' : ''}</div>`;

  card.innerHTML = `
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
      <div style="flex:1">
        <div class="entry-date">${e.date}</div>
        <div class="entry-title">${e.title}</div>
      </div>
      <span style="font-size:12px;color:var(--text-soft);flex-shrink:0;margin-top:2px">✏️</span>
    </div>
    ${bodyHtml}${photoHtml}
    ${tagsHtml ? `<div class="entry-tags-row">${tagsHtml}</div>` : ''}
  `;

  card.onclick = () => openJournalEditor(e.id);
  return card;
}

export function switchJTab(folder, btn) {
  document.querySelectorAll('.journal-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  currentJFolder = folder;
  if (currentTagFilter === 'all') renderJournal();
}

// ── Photo upload sheet ────────────────────────────────────────

export function openJournalAction() {
  document.getElementById('jaction-overlay').classList.add('open');
  document.getElementById('journal-action-sheet').classList.add('open');
}

export function closeJournalAction() {
  document.getElementById('jaction-overlay').classList.remove('open');
  document.getElementById('journal-action-sheet').classList.remove('open');
}

export function openPhotoJournalSheet() {
  uploadedPhotoDataUrl = null;
  document.getElementById('photo-preview').src           = '';
  document.getElementById('photo-preview').style.display = 'none';
  document.getElementById('photo-placeholder').style.display = 'block';
  selectedJFolder = firstFolderId();
  renderFolderSelector('folder-selector', selectedJFolder, id => { selectedJFolder = id; });
  document.getElementById('journal-overlay').classList.add('open');
  document.getElementById('journal-sheet').classList.add('open');
}

export function closeJournalSheet() {
  document.getElementById('journal-overlay').classList.remove('open');
  document.getElementById('journal-sheet').classList.remove('open');
}

export function triggerPhotoInput() {
  document.getElementById('photo-input').click();
}

export function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    uploadedPhotoDataUrl = ev.target.result;
    document.getElementById('photo-preview').src           = ev.target.result;
    document.getElementById('photo-preview').style.display = 'block';
    document.getElementById('photo-placeholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

export function selectFolder(folder, btn) {
  selectedJFolder = folder;
  document.querySelectorAll('#folder-selector .folder-sel-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

export function saveJournalPhoto() {
  const title   = document.getElementById('new-journal-title').value.trim();
  if (!title) return;
  const tagName = document.getElementById('new-tag-name').value.trim();
  const color   = document.querySelector('#color-picker .color-swatch.selected')?.style.background || '#C47060';
  const today   = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  Data.journalEntries.unshift({
    id: Data.nextJournalId(),
    title,
    body: uploadedPhotoDataUrl ? 'Photo entry' : '',
    folder: selectedJFolder,
    date: today,
    tags: tagName ? [{ id: 'photo_' + Date.now(), name: tagName, color }] : [],
    tag: tagName ? { name: tagName, color } : null,
    photo: uploadedPhotoDataUrl || null,
  });

  document.getElementById('new-journal-title').value = '';
  document.getElementById('new-tag-name').value      = '';
  uploadedPhotoDataUrl = null;
  closeJournalSheet();
  currentJFolder = selectedJFolder;
  renderJournal();
  showToast('Photo entry saved 📷');
}

// ── Journal editor ────────────────────────────────────────────

export function openJournalEditor(entryId) {
  editingEntryId = entryId || null;
  show('journal-editor');

  // Reset canvas
  const canvas = document.getElementById('draw-canvas');
  const wrap   = canvas.parentElement;
  canvas.width  = wrap.offsetWidth  || 300;
  canvas.height = wrap.offsetHeight || 400;
  canvasCtx = canvas.getContext('2d');
  canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
  drawMode = false;
  document.getElementById('draw-toggle-btn').classList.remove('active-tool');
  document.getElementById('draw-toolbar').style.display = 'none';
  canvas.classList.remove('active');

  document.getElementById('editor-header-label').textContent = editingEntryId ? 'Edit Entry' : 'New Entry';
  document.getElementById('editor-delete-btn').style.display = editingEntryId ? 'flex' : 'none';

  if (editingEntryId) {
    const entry = Data.journalEntries.find(e => e.id === editingEntryId);
    if (entry) {
      document.getElementById('editor-title').value     = entry.title || '';
      document.getElementById('editor-body').innerHTML  = entry.richBody || entry.body || '';
      selectedEditorFolder = entry.folder || firstFolderId();
      renderFolderSelector('editor-folder-selector', selectedEditorFolder, id => { selectedEditorFolder = id; });

      _editorSelectedTagIds = new Set(getEntryTags(entry).map(t => t.id));
      renderEditorTagChips();

      if (entry.photo && entry.photo.startsWith('data:image')) {
        const img = new Image();
        img.onload = () => canvasCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
        img.src = entry.photo;
      }
      return;
    }
  }

  // New entry defaults
  document.getElementById('editor-title').value    = '';
  document.getElementById('editor-body').innerHTML = '';
  _editorSelectedTagIds = new Set();
  renderEditorTagChips();
  selectedEditorFolder = firstFolderId();
  renderFolderSelector('editor-folder-selector', selectedEditorFolder, id => { selectedEditorFolder = id; });
}

export function selectEditorFolder(folder, btn) {
  selectedEditorFolder = folder;
  document.querySelectorAll('#editor-folder-selector .folder-sel-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

export function saveJournalEntry() {
  const rawTitle     = document.getElementById('editor-title').value.trim();
  const richBody     = document.getElementById('editor-body').innerHTML;
  const bodyText     = richBody.replace(/<[^>]*>/g, '').trim();

  // Discard silently if no real content (new entry only)
  if (!editingEntryId && !rawTitle && !bodyText) {
    editingEntryId = null;
    show('journal');
    renderJournal();
    return;
  }

  const title        = rawTitle || 'Untitled Entry';
  const selectedTags = Data.customTags.filter(t => _editorSelectedTagIds.has(t.id));

  let photo = null;
  const canvas = document.getElementById('draw-canvas');
  if (canvasCtx) { try { photo = canvas.toDataURL(); } catch (err) {} }

  if (editingEntryId) {
    const entry = Data.journalEntries.find(e => e.id === editingEntryId);
    if (entry) {
      entry.title    = title;
      entry.richBody = richBody;
      entry.body     = bodyText;
      entry.folder   = selectedEditorFolder;
      entry.tags     = selectedTags;
      entry.tag      = selectedTags[0] || null;
      if (photo) entry.photo = photo;
    }
    showToast('Entry updated ✍️');
  } else {
    const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    Data.journalEntries.unshift({
      id: Data.nextJournalId(),
      title,
      body: bodyText,
      richBody,
      folder: selectedEditorFolder,
      date: today,
      tags: selectedTags,
      tag:  selectedTags[0] || null,
      photo,
    });
    showToast('Entry saved ✍️');
  }

  editingEntryId = null;
  currentJFolder = selectedEditorFolder;
  Data.saveState();
  show('journal');
  renderJournal();
}

export function deleteJournalEntry() {
  if (!editingEntryId) return;
  if (!confirm('Delete this entry?')) return;
  const idx = Data.journalEntries.findIndex(e => e.id === editingEntryId);
  if (idx > -1) Data.journalEntries.splice(idx, 1);
  editingEntryId = null;
  Data.saveState();
  show('journal');
  renderJournal();
  showToast('Entry deleted');
}

// ── Rich text formatting ──────────────────────────────────────

export function execFmt(cmd) {
  document.execCommand(cmd, false, null);
}

// ── Drawing canvas ────────────────────────────────────────────

export function toggleDraw() {
  drawMode = !drawMode;
  const canvas  = document.getElementById('draw-canvas');
  const btn     = document.getElementById('draw-toggle-btn');
  const toolbar = document.getElementById('draw-toolbar');

  canvas.classList.toggle('active', drawMode);
  btn.classList.toggle('active-tool', drawMode);
  toolbar.style.display = drawMode ? 'flex' : 'none';

  if (drawMode) {
    const wrap    = canvas.parentElement;
    canvas.width  = wrap.offsetWidth;
    canvas.height = wrap.offsetHeight;
    canvasCtx = canvas.getContext('2d');
    setupCanvasEvents(canvas);
  }
}

function setupCanvasEvents(canvas) {
  function getPos(e) {
    const r   = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return { x: src.clientX - r.left, y: src.clientY - r.top };
  }
  function start(e) { e.preventDefault(); isDrawing = true; const p = getPos(e); lastX = p.x; lastY = p.y; }
  function move(e) {
    e.preventDefault();
    if (!isDrawing) return;
    const p = getPos(e);
    canvasCtx.beginPath();
    canvasCtx.moveTo(lastX, lastY);
    canvasCtx.lineTo(p.x, p.y);
    canvasCtx.strokeStyle = drawEraser ? 'white' : drawColor;
    canvasCtx.lineWidth   = drawEraser ? drawSize * 4 : drawSize;
    canvasCtx.lineCap     = 'round';
    canvasCtx.stroke();
    lastX = p.x; lastY = p.y;
  }
  function stop() { isDrawing = false; }

  canvas.addEventListener('mousedown',  start);
  canvas.addEventListener('mousemove',  move);
  canvas.addEventListener('mouseup',    stop);
  canvas.addEventListener('mouseleave', stop);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove',  move,  { passive: false });
  canvas.addEventListener('touchend',   stop);
}

export function clearCanvas() {
  if (canvasCtx) canvasCtx.clearRect(0, 0, document.getElementById('draw-canvas').width, document.getElementById('draw-canvas').height);
}

export function setDrawColor(color, el) {
  drawColor  = color;
  drawEraser = false;
  document.querySelectorAll('.draw-color-btn').forEach(b => b.classList.remove('active-color'));
  el.classList.add('active-color');
}

export function setDrawSize(size, el) {
  drawSize   = size;
  drawEraser = false;
  document.querySelectorAll('.draw-size-btn').forEach(b => b.classList.remove('active-size'));
  el.classList.add('active-size');
}

export function setEraser() {
  drawEraser = true;
  drawSize   = 16;
  document.querySelectorAll('.draw-size-btn').forEach(b => b.classList.remove('active-size'));
}

// ── Tag manager ───────────────────────────────────────────────

export function renderEditorTagChips() {
  const wrap = document.getElementById('editor-tag-chips');
  if (!wrap) return;
  wrap.innerHTML = '';

  Data.customTags.filter(t => _editorSelectedTagIds.has(t.id)).forEach(t => {
    const chip = document.createElement('span');
    chip.style.cssText = `display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:20px;background:${t.color};color:white;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;cursor:pointer`;
    chip.innerHTML = `${t.name} <span style="font-size:11px;opacity:.8">✕</span>`;
    chip.onclick = () => { _editorSelectedTagIds.delete(t.id); renderEditorTagChips(); };
    wrap.appendChild(chip);
  });

  const addBtn = document.createElement('button');
  addBtn.style.cssText = 'padding:4px 10px;border-radius:20px;border:1.5px dashed var(--sand-light);background:transparent;font-family:Lato,sans-serif;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--text-soft);cursor:pointer';
  addBtn.textContent = '+ Add Tag';
  addBtn.onclick = openTagManager;
  wrap.appendChild(addBtn);
}

export function openTagManager() {
  const palette = document.getElementById('tag-color-palette');
  palette.innerHTML = '';

  TAG_PALETTE_COLORS.forEach(c => {
    const sw = document.createElement('div');
    sw.style.cssText = `width:26px;height:26px;border-radius:50%;background:${c};cursor:pointer;border:3px solid ${c === _tagManagerColor ? 'var(--text-dark)' : 'transparent'};transition:border-color .15s;flex-shrink:0`;
    sw.onclick = () => {
      pickTagColor(c);
      palette.querySelectorAll('div').forEach(s => s.style.borderColor = 'transparent');
      sw.style.borderColor = 'var(--text-dark)';
    };
    palette.appendChild(sw);
  });

  document.getElementById('tag-custom-color').value = _tagManagerColor;
  document.getElementById('tag-color-preview').style.background = _tagManagerColor;
  renderTagManagerList();
  document.getElementById('tag-manager-overlay').classList.add('open');
  document.getElementById('tag-manager-sheet').classList.add('open');
}

export function closeTagManager() {
  document.getElementById('tag-manager-overlay').classList.remove('open');
  document.getElementById('tag-manager-sheet').classList.remove('open');
  renderEditorTagChips();
}

export function pickTagColor(color) {
  _tagManagerColor = color;
  document.getElementById('tag-color-preview').style.background = color;
  document.getElementById('tag-custom-color').value = color;
  const palette = document.getElementById('tag-color-palette');
  if (palette) palette.querySelectorAll('div').forEach(sw => {
    sw.style.borderColor = sw.style.background === color ? 'var(--text-dark)' : 'transparent';
  });
}

export function createTag() {
  const name = document.getElementById('new-tag-name-input').value.trim();
  if (!name) { showToast('Enter a tag name first'); return; }
  if (Data.customTags.find(t => t.name.toLowerCase() === name.toLowerCase())) { showToast('Tag already exists'); return; }

  const newTag = { id: Data.nextTagId(), name, color: _tagManagerColor };
  Data.customTags.push(newTag);
  Data.rebuildTagRegistry();
  _editorSelectedTagIds.add(newTag.id);
  Data.saveState();
  document.getElementById('new-tag-name-input').value = '';
  renderTagManagerList();
  renderEditorTagChips();
  showToast('Tag created! 🏷');
}

function renderTagManagerList() {
  const list = document.getElementById('tag-manager-list');
  list.innerHTML = '';

  if (!Data.customTags.length) {
    list.innerHTML = '<div style="color:var(--text-soft);font-size:12px;padding:8px 0">No tags yet. Create one above.</div>';
    return;
  }

  Data.customTags.forEach(tag => {
    const row = document.createElement('div');
    const isSelected = _editorSelectedTagIds.has(tag.id);
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--sand-light)';
    row.innerHTML = `
      <div style="width:22px;height:22px;border-radius:50%;background:${tag.color};flex-shrink:0"></div>
      <div style="flex:1;font-size:13px;font-weight:700;color:var(--text-dark)">${tag.name}</div>
      <button data-tagid="${tag.id}" class="tag-toggle-btn" style="padding:4px 10px;border-radius:20px;border:1.5px solid ${isSelected ? tag.color : 'var(--sand-light)'};background:${isSelected ? tag.color + '22' : 'transparent'};font-family:Lato,sans-serif;font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${isSelected ? tag.color : 'var(--text-soft)'};cursor:pointer">${isSelected ? '✓ Added' : '+ Add'}</button>
      <button data-delid="${tag.id}" class="tag-del-btn" style="background:none;border:none;font-size:15px;color:var(--text-soft);cursor:pointer;padding:2px 4px">🗑</button>
    `;
    row.querySelector('.tag-toggle-btn').onclick = () => toggleTagOnEntry(tag.id);
    row.querySelector('.tag-del-btn').onclick    = () => deleteTag(tag.id);
    list.appendChild(row);
  });
}

function toggleTagOnEntry(tagId) {
  if (_editorSelectedTagIds.has(tagId)) _editorSelectedTagIds.delete(tagId);
  else _editorSelectedTagIds.add(tagId);
  renderTagManagerList();
}

function deleteTag(tagId) {
  const idx = Data.customTags.findIndex(t => t.id === tagId);
  if (idx > -1) {
    Data.customTags.splice(idx, 1);
    _editorSelectedTagIds.delete(tagId);
    Data.journalEntries.forEach(e => { if (e.tags) e.tags = e.tags.filter(t => t.id !== tagId); });
    Data.rebuildTagRegistry();
    if (currentTagFilter === tagId) currentTagFilter = 'all';
    Data.saveState();
  }
  renderTagManagerList();
  renderEditorTagChips();
  showToast('Tag deleted');
}

// ── Folder manager ────────────────────────────────────────────

export function openFolderManager() {
  renderFolderManagerList();
  document.getElementById('new-folder-name').value = '';
  document.getElementById('folder-manager-overlay').classList.add('open');
  document.getElementById('folder-manager-sheet').classList.add('open');
}

export function closeFolderManager() {
  document.getElementById('folder-manager-overlay').classList.remove('open');
  document.getElementById('folder-manager-sheet').classList.remove('open');
  if (!Data.customFolders.find(f => f.id === currentJFolder)) {
    currentJFolder = firstFolderId();
  }
  renderJournal();
}

function renderFolderManagerList() {
  const list = document.getElementById('folder-manager-list');
  list.innerHTML = '';
  const onlyOne = Data.customFolders.length === 1;
  Data.customFolders.forEach(f => {
    const count = Data.journalEntries.filter(e => e.folder === f.id).length;
    const row   = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--sand-light)';
    row.innerHTML = `
      <div style="flex:1;font-size:13px;font-weight:700;color:var(--text-dark)">${f.label}</div>
      ${count ? `<span style="font-size:11px;color:var(--text-soft)">${count} entr${count === 1 ? 'y' : 'ies'}</span>` : ''}
      <button data-fid="${f.id}" style="background:none;border:none;font-size:15px;color:${onlyOne ? 'var(--sand-light)' : 'var(--text-soft)'};cursor:${onlyOne ? 'default' : 'pointer'};padding:2px 4px" ${onlyOne ? 'disabled' : ''}>🗑</button>
    `;
    const delBtn = row.querySelector('[data-fid]');
    if (!onlyOne) delBtn.onclick = () => deleteFolderById(f.id);
    list.appendChild(row);
  });
}

export function addFolder() {
  const input = document.getElementById('new-folder-name');
  const name  = input.value.trim();
  if (!name) { showToast('Enter a folder name'); return; }
  if (Data.customFolders.find(f => f.label.toLowerCase() === name.toLowerCase())) {
    showToast('Folder already exists'); return;
  }
  Data.customFolders.push({ id: 'f_' + Date.now(), label: name });
  Data.saveState();
  input.value = '';
  renderFolderManagerList();
  showToast('Folder added 📁');
}

function deleteFolderById(id) {
  const count = Data.journalEntries.filter(e => e.folder === id).length;
  if (count > 0) {
    showToast(`Can't delete — ${count} entr${count === 1 ? 'y' : 'ies'} inside`);
    return;
  }
  if (Data.customFolders.length === 1) {
    showToast('Keep at least one folder');
    return;
  }
  const idx = Data.customFolders.findIndex(f => f.id === id);
  if (idx > -1) Data.customFolders.splice(idx, 1);
  Data.saveState();
  renderFolderManagerList();
}
