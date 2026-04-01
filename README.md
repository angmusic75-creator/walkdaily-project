# WalkDaily

A faith, habits, and growth companion app. Built as a vanilla JS PWA — no frameworks, no build step required.

## Project Structure

```
walkdaily-project/
├── index.html                  ← Entry point — assembles all screens
├── manifest.json               ← PWA manifest
├── sw.js                       ← Service worker (offline support)
├── public/
│   └── icons/                  ← App icons (192px, 512px)
└── src/
    ├── styles/
    │   ├── base.css            ← Reset, CSS variables, typography
    │   ├── components.css      ← Shared UI (buttons, sheets, nav, toast)
    │   ├── home.css            ← Home screen + streak ribbon
    │   ├── habits.css          ← Habits screen
    │   ├── prayer.css          ← Prayer + profiles screens
    │   └── journal.css         ← Journal + editor screens
    └── js/
        ├── data.js             ← All seed data + state variables
        ├── nav.js              ← Screen navigation
        ├── home.js             ← Streaks, habits (home screen)
        ├── prayer.js           ← Prayer status, profiles, detail sheet
        ├── journal.js          ← Journal list, editor, tags
        └── habits.js           ← Habits screen (full CRUD + tracking)
```

## Running Locally

Just open `index.html` in a browser. No build step, no server needed for dev.

For PWA features (install prompt, offline), serve over HTTP:
```bash
npx serve .
```
Then open http://localhost:3000

## Deploying to Netlify

1. Drag the entire `walkdaily-project` folder into netlify.com/drop
2. Done — you get a live URL in seconds

## Working with Claude Code

This project is intentionally simple — vanilla HTML/CSS/JS with no build tooling.
Each file is self-contained and clearly labelled. To add a feature:
- New screen → add HTML to `index.html`, CSS to the relevant stylesheet, JS to the relevant module
- New data → add to `src/js/data.js`
- Styling changes → find the right `.css` file by screen name

## Tech Stack

- Vanilla JS (ES6+)
- CSS custom properties (no preprocessor)
- No framework, no bundler
- PWA: manifest + service worker
- Fonts: Google Fonts (Playfair Display + Lato)
