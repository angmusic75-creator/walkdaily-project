// ============================================================
// nav.js — Screen navigation and shared utilities
// ============================================================

import { renderPrayerStatus } from './prayer.js';
import { renderJournal }      from './journal.js';
import { renderHabits }       from './habits.js';
import { renderStreakRibbon }  from './home.js';
import * as Data from './data.js';

// Maps screen id → bottom nav button index (0-based)
const NAV_MAP = {
  home:    0,
  habits:  1,
  prayer:  2,
  journal: 3,
};

/**
 * Navigate to a screen by id.
 * Also syncs the active state across all bottom navs on the page.
 */
export function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

export async function navTo(id) {
  show(id);

  const idx = NAV_MAP[id];
  if (idx !== undefined) {
    document.querySelectorAll('.bottom-nav').forEach(nav => {
      nav.querySelectorAll('.nav-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i === idx);
      });
    });
  }

  // Trigger renders for data-driven screens
  if (id === 'journal') renderJournal();
  if (id === 'prayer')  renderPrayerStatus();
  if (id === 'habits')  renderHabits();
  if (id === 'prayer-profiles') {
    const { renderGroupTabs, renderPrayerProfiles } = await import('./prayer.js');
    renderGroupTabs();
    renderPrayerProfiles();
  }
}

/** Show a toast notification */
export function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

/** Time-based greeting */
export function updateGreeting() {
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
  const nameEl = document.getElementById('home-name');
  const greetEl = document.getElementById('home-greeting');
  if (greetEl) greetEl.textContent = greeting;
  // userName is updated by doSignup/doLogin
}

/** Auth flow */
export function doSignup() {
  const name = document.getElementById('signup-name').value.trim();
  if (name) {
    Data.setUserName(name);
    document.getElementById('home-name').textContent = name;
    Data.saveState();
  }
  navTo('home');
}

export function doLogin() {
  const name = document.getElementById('login-email').value.split('@')[0] || 'Friend';
  Data.setUserName(name);
  document.getElementById('home-name').textContent = name;
  Data.saveState();
  navTo('home');
}

/** Daily verse + mission */
export function setDailyContent() {
  import('./data.js').then(({ DAILY_VERSES, WEEKLY_MISSIONS }) => {
    const day = new Date().getDate();
    const verse = DAILY_VERSES[day % DAILY_VERSES.length];
    const mission = WEEKLY_MISSIONS[day % WEEKLY_MISSIONS.length];

    const vt = document.getElementById('home-verse-text');
    const vr = document.getElementById('home-verse-ref');
    const hm = document.getElementById('home-mission');

    if (vt) vt.textContent = `"${verse.text}"`;
    if (vr) vr.textContent = `— ${verse.ref}`;
    if (hm) hm.textContent = mission.text;
  });
}
