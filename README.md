# 🌿 My Plants

A personal houseplant care tracker — watering schedules, care tips, and reminders for 15 houseplants, in **English and Persian (فارسی)**.

Built as a Progressive Web App (PWA): installable on iPhone directly from Safari, works offline, remembers watering history.

---

## Features

- 15 plants pre-loaded with full care guides
- Bilingual: English + Persian names
- Tap to water — logs the date and tracks history
- Status badges: water now / water soon / all good
- Filter by: easy care, flowering, succulents, needs water
- Search in English or Persian
- Persistent storage via `localStorage`
- Installable as a home screen app on iPhone (no App Store)

---

## Project structure

```
my-plants/
├── index.html          ← App shell & markup
├── manifest.json       ← PWA manifest (makes it installable)
├── css/
│   └── style.css       ← All styles
├── js/
│   ├── plants.js       ← Plant data (edit this to add/change plants)
│   ├── store.js        ← localStorage helpers & date utilities
│   └── app.js          ← UI logic & event handling
└── icons/
    ├── icon-192.svg
    └── icon-512.svg
```

---

## Deploy on GitHub Pages (free)

1. **Create a new repo** on github.com — name it `my-plants` (or anything)
2. **Upload all files**, keeping the folder structure intact
3. Go to **Settings → Pages**
4. Under *Source*, choose `Deploy from a branch` → `main` → `/ (root)`
5. Click **Save** — your site will be live at:
   `https://<your-username>.github.io/my-plants/`

---

## Install on iPhone

1. Open the GitHub Pages URL in **Safari** (must be Safari)
2. Tap the **Share** button (box with arrow)
3. Scroll down → tap **"Add to Home Screen"**
4. Name it **My Plants** → tap **Add**

It appears as a full-screen app on your home screen. No App Store, no subscriptions.

---

## Adding or editing plants

Open `js/plants.js` — each plant is an object in the `PLANTS` array.

```js
{
  id: "p15",                          // unique, never change after creation
  name: "Snake Plant",
  persian: "گیاه مار",
  latin: "Sansevieria trifasciata",
  emoji: "🌱",
  cat: "Tropical foliage",
  water: "Every 14–21 days",
  waterFull: "Let soil dry completely. Very drought tolerant.",
  light: "Low to bright indirect",
  temp: "15–30 °C",
  diff: "Easy",
  tips: "One of the best air-purifying plants. Thrives on neglect.",
  waterDays: 16,
  tags: ["easy", "tropical"],        // easy | tropical | succulent | flowering | cactus | palm
},
```

---

## Tech stack

Vanilla HTML, CSS, JavaScript — no frameworks, no build step, no dependencies.
Just open `index.html` in a browser.
