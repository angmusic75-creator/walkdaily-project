// ============================================================
// data.js — All seed data, state variables, and constants
// ============================================================

// ── SVG Assets ──────────────────────────────────────────────

export const OLIVE_SVG = `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
  <path d="M15,70 Q28,52 42,38 Q54,26 66,14" stroke="#6B7B3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M27,55 Q22,46 18,40" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M36,44 Q30,38 26,30" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M47,33 Q42,28 40,20" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M57,22 Q53,18 52,10" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M27,55 Q34,50 38,46" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M36,44 Q42,40 46,38" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M47,33 Q52,30 56,28" stroke="#7A8C45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="16" cy="38" rx="5" ry="9" fill="#5B8C6A" transform="rotate(-30,16,38)" opacity=".9"/>
  <ellipse cx="23" cy="27" rx="5" ry="9" fill="#6B7B3A" transform="rotate(-40,23,27)" opacity=".9"/>
  <ellipse cx="36" cy="17" rx="4.5" ry="8" fill="#5B8C6A" transform="rotate(-50,36,17)" opacity=".85"/>
  <ellipse cx="49" cy="8" rx="4" ry="7" fill="#7A8C45" transform="rotate(-55,49,8)" opacity=".85"/>
  <ellipse cx="40" cy="48" rx="5" ry="9" fill="#6B7B3A" transform="rotate(30,40,48)" opacity=".9"/>
  <ellipse cx="48" cy="38" rx="5" ry="9" fill="#5B8C6A" transform="rotate(25,48,38)" opacity=".9"/>
  <ellipse cx="58" cy="26" rx="4.5" ry="8" fill="#7A8C45" transform="rotate(20,58,26)" opacity=".85"/>
  <ellipse cx="65" cy="12" rx="4" ry="7" fill="#6B7B3A" transform="rotate(15,65,12)" opacity=".8"/>
  <ellipse cx="20" cy="43" rx="3.5" ry="5" fill="#4A6B30" opacity=".9"/>
  <ellipse cx="32" cy="31" rx="3" ry="4.5" fill="#3D5A26" opacity=".9"/>
  <ellipse cx="44" cy="21" rx="3" ry="4.5" fill="#4A6B30" opacity=".85"/>
  <ellipse cx="55" cy="14" rx="2.5" ry="4" fill="#3D5A26" opacity=".85"/>
</svg>`;

export const FOOTPRINTS_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="skyG2" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#F2D87A"/>
      <stop offset="50%" stop-color="#D4824A"/>
      <stop offset="100%" stop-color="#7A3A18"/>
    </radialGradient>
    <radialGradient id="sunGlow2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFE97A" stop-opacity=".9"/>
      <stop offset="100%" stop-color="#F0A040" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sandGrad" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#DDAA70"/>
      <stop offset="100%" stop-color="#B87840"/>
    </radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#skyG2)"/>
  <ellipse cx="100" cy="62" rx="46" ry="46" fill="url(#sunGlow2)"/>
  <circle cx="100" cy="62" r="15" fill="#FFF0A0" opacity=".95"/>
  <rect x="0" y="128" width="200" height="5" fill="#C09060" opacity=".25"/>
  <path d="M0 132 Q40 126 80 132 Q120 138 160 131 Q180 128 200 133" stroke="#B08050" stroke-width="1.5" fill="none" opacity=".45"/>
  <ellipse cx="100" cy="182" rx="120" ry="44" fill="url(#sandGrad)"/>
  <ellipse cx="100" cy="175" rx="120" ry="36" fill="#C89050"/>
  <path d="M 58,178 Q 54,174 53,168 Q 52,160 56,154 Q 59,149 64,145 Q 68,142 72,143 Q 77,144 79,148 Q 82,152 81,158 Q 80,165 76,170 Q 72,176 66,180 Q 62,182 58,178 Z" fill="#4A2C14" opacity=".72"/>
  <ellipse cx="60.5" cy="140" rx="4.8" ry="4.2" fill="#4A2C14" opacity=".72"/>
  <ellipse cx="65.5" cy="137.5" rx="4" ry="3.6" fill="#4A2C14" opacity=".7"/>
  <ellipse cx="70" cy="137.8" rx="3.5" ry="3.3" fill="#4A2C14" opacity=".68"/>
  <ellipse cx="74" cy="139.5" rx="3" ry="2.9" fill="#4A2C14" opacity=".65"/>
  <ellipse cx="77.5" cy="142.5" rx="2.5" ry="2.5" fill="#4A2C14" opacity=".62"/>
  <path d="M 106,162 Q 103,157 102,151 Q 101,142 106,136 Q 109,131 114,128 Q 119,126 123,127 Q 128,129 130,134 Q 132,140 130,147 Q 128,154 123,159 Q 118,165 112,166 Q 108,167 106,162 Z" fill="#4A2C14" opacity=".72"/>
  <ellipse cx="107.5" cy="123.5" rx="4.8" ry="4.2" fill="#4A2C14" opacity=".72"/>
  <ellipse cx="112.5" cy="121" rx="4" ry="3.6" fill="#4A2C14" opacity=".7"/>
  <ellipse cx="117" cy="121" rx="3.5" ry="3.3" fill="#4A2C14" opacity=".68"/>
  <ellipse cx="121" cy="122.5" rx="3" ry="2.9" fill="#4A2C14" opacity=".65"/>
  <ellipse cx="124.5" cy="125.5" rx="2.5" ry="2.5" fill="#4A2C14" opacity=".62"/>
</svg>`;

// ── Content Library ──────────────────────────────────────────

export const DAILY_VERSES = [
  { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
  { text: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
  { text: "Trust in the Lord with all your heart and lean not on your own understanding.", ref: "Proverbs 3:5" },
  { text: "For God so loved the world that He gave His only Son.", ref: "John 3:16" },
  { text: "Be strong and courageous. Do not be afraid; do not be discouraged.", ref: "Joshua 1:9" },
  { text: "And we know that in all things God works for the good of those who love Him.", ref: "Romans 8:28" },
  { text: "But seek first his kingdom and his righteousness, and all these things will be given to you.", ref: "Matthew 6:33" },
  { text: "Cast all your anxiety on him because he cares for you.", ref: "1 Peter 5:7" },
  { text: "The Lord your God is with you, the Mighty Warrior who saves.", ref: "Zephaniah 3:17" },
  { text: "I am the vine; you are the branches. If you remain in me, you will bear much fruit.", ref: "John 15:5" },
  { text: "For I know the plans I have for you, declares the Lord — plans to prosper you and not to harm you.", ref: "Jeremiah 29:11" },
  { text: "He gives strength to the weary and increases the power of the weak.", ref: "Isaiah 40:29" },
  { text: "But those who hope in the Lord will renew their strength. They will soar on wings like eagles.", ref: "Isaiah 40:31" },
  { text: "God is our refuge and strength, an ever-present help in trouble.", ref: "Psalm 46:1" },
  { text: "Greater is he that is in you, than he that is in the world.", ref: "1 John 4:4" },
  { text: "Be kind and compassionate to one another, forgiving each other.", ref: "Ephesians 4:32" },
  { text: "Your word is a lamp for my feet, a light on my path.", ref: "Psalm 119:105" },
  { text: "Come to me, all you who are weary and burdened, and I will give you rest.", ref: "Matthew 11:28" },
  { text: "The steadfast love of the Lord never ceases; his mercies never come to an end.", ref: "Lamentations 3:22" },
  { text: "Delight yourself in the Lord, and He will give you the desires of your heart.", ref: "Psalm 37:4" },
  { text: "The peace of God, which transcends all understanding, will guard your hearts and your minds.", ref: "Philippians 4:7" },
  { text: "Therefore, if anyone is in Christ, the new creation has come.", ref: "2 Corinthians 5:17" },
  { text: "Even though I walk through the darkest valley, I will fear no evil, for you are with me.", ref: "Psalm 23:4" },
  { text: "He heals the brokenhearted and binds up their wounds.", ref: "Psalm 147:3" },
  { text: "With God all things are possible.", ref: "Matthew 19:26" },
  { text: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.", ref: "Psalm 34:18" },
  { text: "Be still, and know that I am God.", ref: "Psalm 46:10" },
  { text: "Draw near to God and He will draw near to you.", ref: "James 4:8" },
  { text: "Love one another as I have loved you.", ref: "John 15:12" },
  { text: "My grace is sufficient for you, for my power is made perfect in weakness.", ref: "2 Corinthians 12:9" },
  { text: "Now faith is confidence in what we hope for and assurance about what we do not see.", ref: "Hebrews 11:1" },
];

export const WEEKLY_MISSIONS = [
  { title: "Buy Someone a Meal", text: "Pay for a stranger's coffee or a friend's lunch. A small act that reflects God's abundance in your life." },
  { title: "Write a Gratitude Letter", text: "Write a handwritten letter to someone who impacted your faith journey. Send it or deliver it in person." },
  { title: "Pray Over Your Neighborhood", text: "Take a walk through your neighborhood and silently pray for each home you pass." },
  { title: "Encourage Three People", text: "Send three intentional, specific encouragement messages — a text, a note, or a call." },
  { title: "Fast and Pray", text: "Choose one meal this week to fast. Use that time to pray specifically for a breakthrough you need." },
];

// ── App State ────────────────────────────────────────────────

export let userName = 'Friend';

// Prayer state
export let prayerCategories = [
  { id: 'personal', name: 'Personal', icon: '✨', color: '#9B6FAB', custom: false },
  { id: 'family',   name: 'Family',   icon: '👨‍👩‍👧', color: '#C8A45A', custom: false },
  { id: 'friends',  name: 'Friends',  icon: '👫', color: '#6A7FA8', custom: false },
  { id: 'church',   name: 'Church',   icon: '⛪', color: '#5B8C6A', custom: false },
  { id: 'work',     name: 'Work',     icon: '💼', color: '#A87060', custom: false },
];

export let prayerProfiles = [
  { name: 'My Prayers', emoji: '✨', catId: 'personal', recentDate: Date.now() - 3600000 },
  { name: 'Mom',        emoji: '👩', catId: 'family',   recentDate: Date.now() - 86400000 },
  { name: 'Dad',        emoji: '👨', catId: 'family',   recentDate: null },
  { name: 'Marcus',     emoji: '🙋', catId: 'friends',  recentDate: Date.now() - 7200000 },
  { name: 'Jasmine',    emoji: '💛', catId: 'friends',  recentDate: null },
  { name: 'Pastor',     emoji: '✝️', catId: 'church',   recentDate: null },
  { name: 'My Church',  emoji: '⛪', catId: 'church',   recentDate: Date.now() - 172800000 },
  { name: 'Team',       emoji: '💼', catId: 'work',     recentDate: null },
];

export let prayerRequests = [
  { id: 1,  text: 'Lord, quiet my heart and guide my steps today.',      status: 'in-progress', profileIdx: 0, date: 'Mar 12' },
  { id: 2,  text: 'Help me forgive and release what I have been holding.', status: 'in-progress', profileIdx: 0, date: 'Mar 10' },
  { id: 3,  text: 'Healing and peace in her daily walk with God.',        status: 'in-progress', profileIdx: 1, date: 'Mar 10' },
  { id: 4,  text: 'Wisdom and strength in his work.',                     status: 'in-progress', profileIdx: 2, date: 'Mar 9' },
  { id: 5,  text: 'Got the job! Continued favor.',                        status: 'answered',    profileIdx: 3, date: 'Mar 1' },
  { id: 6,  text: 'Peace as she navigates a new chapter.',                status: 'in-progress', profileIdx: 4, date: 'Mar 8' },
  { id: 7,  text: 'Anointing, health, and spiritual covering.',           status: 'in-progress', profileIdx: 5, date: 'Mar 7' },
  { id: 8,  text: 'Unity, outreach impact, revival.',                     status: 'in-progress', profileIdx: 6, date: 'Mar 5' },
  { id: 9,  text: 'Harmony and integrity across the team.',               status: 'in-progress', profileIdx: 7, date: 'Mar 4' },
  { id: 10, text: 'Grateful — my loan was approved!',                     status: 'answered',    profileIdx: 0, date: 'Feb 28' },
  { id: 11, text: 'Old prayer — keeping for memory.',                     status: 'archived',    profileIdx: 1, date: 'Feb 10' },
];

export let prayerReqCounter = 12;

// Journal state
export let customFolders = [
  { id: 'bible',     label: 'Bible'     },
  { id: 'sermon',    label: 'Sermons'   },
  { id: 'personal',  label: 'Personal'  },
  { id: 'gratitude', label: 'Gratitude' },
];

export let customTags = [
  { id: 't1', name: 'Peace',    color: '#5B8C6A' },
  { id: 't2', name: 'Growth',   color: '#A08050' },
  { id: 't3', name: 'Faith',    color: '#6A7FA8' },
  { id: 't4', name: 'Revival',  color: '#C47060' },
  { id: 't5', name: 'Thankful', color: '#C8A45A' },
];

export let tagIdCounter = 6;

export let tagRegistry = {};

export function rebuildTagRegistry() {
  tagRegistry = {};
  customTags.forEach(t => { tagRegistry[t.name] = t.color; });
}

export let journalEntries = [
  { id: 1, title: 'Psalms 23 — The Lord is my Shepherd', body: "Reflecting on peace in God's provision...",                         folder: 'bible',      date: 'March 12, 2026', tags: [{ id: 't1', name: 'Peace',    color: '#5B8C6A' }], photo: null },
  { id: 2, title: 'John 15 — The True Vine',              body: "Understanding what it means to abide in Christ...",                 folder: 'bible',      date: 'March 10, 2026', tags: [{ id: 't2', name: 'Growth',   color: '#A08050' }], photo: null },
  { id: 3, title: 'Sermon: Walking by Faith',             body: "Faith is not the absence of doubt but choosing to trust anyway...", folder: 'sermon',     date: 'March 8, 2026',  tags: [{ id: 't3', name: 'Faith',    color: '#6A7FA8' }], photo: null },
  { id: 4, title: 'Revival Series pt. 2',                 body: "Powerful message on the Holy Spirit moving in our generation...",   folder: 'sermon',     date: 'March 5, 2026',  tags: [{ id: 't4', name: 'Revival',  color: '#C47060' }], photo: null },
  { id: 5, title: 'Grateful for the little things',       body: "Morning quiet time, a kind word from a friend, sunshine...",        folder: 'gratitude',  date: 'March 12, 2026', tags: [{ id: 't5', name: 'Thankful', color: '#C8A45A' }], photo: null },
  { id: 6, title: 'Romans 8 — morning reflection',        body: "Nothing can separate us from the love of God...",                   folder: 'personal',   date: 'March 11, 2026', tags: [{ id: 't1', name: 'Peace',    color: '#5B8C6A' }], photo: null },
];

export let journalIdCounter = 7;

// Streak state
export let streakData = [
  { id: 's1', num: 7,  label: 'Prayer',  icon: '🔥' },
  { id: 's2', num: 5,  label: 'Reading', icon: '📖' },
  { id: 's3', num: 3,  label: 'Water',   icon: '💧' },
  { id: 's4', num: 12, label: 'Gym',     icon: '🏋️' },
  { id: 's5', num: 4,  label: 'Mood',    icon: '😊' },
];

export let streakIdCounter = 6;

// Home section order
export let homeSectionOrder = ['verse', 'streaks', 'mission', 'habits'];

// Habits state
export let habitCategories = [
  { id: 'spiritual', label: 'Spiritual Wellness', icon: '🕊️', color: '#A08050', light: '#A0805018' },
  { id: 'physical',  label: 'Physical Wellness',  icon: '💪', color: '#5B8C6A', light: '#5B8C6A18' },
  { id: 'mental',    label: 'Mental & Emotional', icon: '🧠', color: '#6A7FA8', light: '#6A7FA818' },
];

export function getHabitCat(id) {
  return habitCategories.find(c => c.id === id)
    || { id, label: id, icon: '📌', color: '#A08050', light: '#A0805018' };
}

export let habits = [
  { id: 'h1', name: 'Morning Prayer',   icon: '🙏', cat: 'spiritual', streak: 7,  doneToday: false },
  { id: 'h2', name: 'Bible Reading',    icon: '📖', cat: 'spiritual', streak: 5,  doneToday: false },
  { id: 'h3', name: 'Worship Music',    icon: '🎶', cat: 'spiritual', streak: 3,  doneToday: false },
  { id: 'h4', name: 'Walk 30 Minutes',  icon: '🚶', cat: 'physical',  streak: 12, doneToday: false },
  { id: 'h5', name: 'Drink Water',      icon: '💧', cat: 'physical',  streak: 9,  doneToday: false },
  { id: 'h6', name: 'Healthy Eating',   icon: '🍎', cat: 'physical',  streak: 4,  doneToday: false },
  { id: 'h7', name: 'Gratitude Journal',icon: '✍️', cat: 'mental',    streak: 6,  doneToday: false },
  { id: 'h8', name: 'Mood Check-in',    icon: '😊', cat: 'mental',    streak: 2,  doneToday: false },
];

export let habitIdCounter = 9;

// ── Setters & counter helpers ────────────────────────────────
// ES module namespace objects are read-only from outside; mutations like
// Data.counter++ silently fail. These helpers run inside the module where
// the variables are writable.

export function setUserName(name)  { userName = name; }
export function nextHabitId()      { return 'h' + habitIdCounter++; }
export function nextStreakId()      { return 's' + streakIdCounter++; }
export function nextPrayerReqId()  { return prayerReqCounter++; }
export function nextJournalId()    { return journalIdCounter++; }
export function nextTagId()        { return 't' + tagIdCounter++; }

// ── localStorage persistence ──────────────────────────────────

export function saveState() {
  try {
    localStorage.setItem('walkdaily_v1', JSON.stringify({
      userName,
      homeSectionOrder,
      customFolders,
      prayerCategories,
      prayerProfiles,
      prayerRequests,
      prayerReqCounter,
      customTags,
      tagIdCounter,
      journalEntries,
      journalIdCounter,
      streakData,
      streakIdCounter,
      habitCategories,
      habits,
      habitIdCounter,
    }));
  } catch (e) { console.warn('WalkDaily: saveState failed', e); }
}

export function loadState() {
  try {
    const raw = localStorage.getItem('walkdaily_v1');
    if (!raw) return;
    const s = JSON.parse(raw);
    if (s.userName !== undefined)          userName         = s.userName;
    if (Array.isArray(s.homeSectionOrder) && s.homeSectionOrder.length) homeSectionOrder = s.homeSectionOrder;
    if (Array.isArray(s.customFolders) && s.customFolders.length) customFolders = s.customFolders;
    if (Array.isArray(s.prayerCategories)) prayerCategories = s.prayerCategories;
    if (Array.isArray(s.prayerProfiles))   prayerProfiles   = s.prayerProfiles;
    if (Array.isArray(s.prayerRequests))   prayerRequests   = s.prayerRequests;
    if (s.prayerReqCounter !== undefined)  prayerReqCounter = s.prayerReqCounter;
    if (Array.isArray(s.customTags))       customTags       = s.customTags;
    if (s.tagIdCounter !== undefined)      tagIdCounter     = s.tagIdCounter;
    if (Array.isArray(s.journalEntries))   journalEntries   = s.journalEntries;
    if (s.journalIdCounter !== undefined)  journalIdCounter = s.journalIdCounter;
    if (Array.isArray(s.streakData))       streakData       = s.streakData;
    if (s.streakIdCounter !== undefined)   streakIdCounter  = s.streakIdCounter;
    if (Array.isArray(s.habitCategories) && s.habitCategories.length) habitCategories = s.habitCategories;
    if (Array.isArray(s.habits))           habits           = s.habits;
    if (s.habitIdCounter !== undefined)    habitIdCounter   = s.habitIdCounter;
  } catch (e) { console.warn('WalkDaily: loadState failed', e); }
}
