# Pulse — React Analytics Dashboard

![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2-22B5BF)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)
![Tests](https://img.shields.io/badge/tests-63_passing-2E7D32)
![License](https://img.shields.io/badge/License-MIT-blue)

A modern, production-quality **admin & analytics dashboard** single-page app built
with **React 18, Vite, React Router and Recharts**. It ships a polished sidebar
layout, KPI cards with sparklines, interactive charts, a fully featured data
table (search + sort + pagination), a settings screen, and a persisted
**light/dark theme** — all styled with a compact design-token system and built
from **reusable, tested components**.

The data comes from a self-contained **mock service** that mirrors a real REST
API (Promises + simulated latency + deterministic seed), so the UI is
**API-ready**: swapping in `fetch()` is a one-line change per method.

---

## Highlights

- **Reusable component library** — `Card`, `StatTile`, `ChartPanel`, `DataTable`,
  `Badge`/`StatusPill`, `Avatar`, `Switch`, `Sparkline` and a themed
  `ChartTooltip`, each documented and composable.
- **Three real pages** behind a persistent app shell:
  - **Overview** — four KPI tiles with trend sparklines and signed deltas, plus
    area, donut, stacked-bar and line charts.
  - **Users** — a 176-row data table with debounced search, tri-state column
    sorting, status filters, pagination and rich cell renderers.
  - **Settings** — profile form, appearance controls and notification toggles,
    all persisted to `localStorage`.
- **Light / dark mode** — an accessible segmented toggle, persisted to
  `localStorage`, applied before first paint (no flash), and respectful of the
  OS `prefers-color-scheme` until the user chooses.
- **Design-token CSS system** — one source of truth for color, spacing, radius,
  typography and elevation; both themes defined as token overrides.
- **CVD-safe chart palette** — a fixed categorical color order with light/dark
  steps, text-labelled legends and custom tooltips so identity is never conveyed
  by color alone.
- **Fully responsive** — desktop rail collapses to a slide-in drawer; grids
  reflow; tables scroll within their own container so the page never scrolls
  sideways.
- **Genuinely tested** — 63 unit/component tests (Vitest + React Testing
  Library) covering formatters, table logic, the theme provider and interactive
  components.
- **Accessible by default** — semantic landmarks, `aria-sort` on sortable
  headers, `aria-pressed` toggles, keyboard-operable controls, visible focus
  rings and `prefers-reduced-motion` support.

---

## Tech stack

| Layer          | Choice                                             |
| -------------- | -------------------------------------------------- |
| UI framework   | React 18 (function components + hooks)             |
| Build tool     | Vite 5                                             |
| Routing        | React Router 6                                     |
| Charts         | Recharts 2                                         |
| Styling        | Hand-authored CSS with custom-property design tokens |
| Testing        | Vitest + React Testing Library + jsdom             |
| Tooling        | ESLint (React + Hooks plugins)                     |

No UI kit, no CSS framework, no state library — everything is original and
dependency-light on purpose.

---

## UI at a glance

```
┌───────────────┬──────────────────────────────────────────────────────────┐
│  ◆ Pulse      │  Overview                        [☀/☾]  🔔   ◕ Morgan ▾   │
│               ├──────────────────────────────────────────────────────────┤
│  ANALYTICS    │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌─────────┐ │
│  ▸ Overview   │  │ MRR   ▲12% │ │ Users ▲8%  │ │ Conv. ▲2%  │ │ Churn ▼ │ │
│    Users      │  │ $1.2M      │ │ 137        │ │ 41.2%      │ │ 2.7%    │ │
│    Settings   │  │ ∿∿∿∿╱      │ │ ∿∿╱∿╱      │ │ ╱∿∿╱       │ │ ╲∿╲∿    │ │
│               │  └────────────┘ └────────────┘ └────────────┘ └─────────┘ │
│               │  ┌───────────────────────────────┐ ┌────────────────────┐ │
│               │  │ Revenue vs. expenses          │ │  Users by plan     │ │
│               │  │      ╱╲    ╱╲╱                 │ │      ╭───╮         │ │
│               │  │   ╱╲╱  ╲╱╲╱   (area)          │ │     │ ◕   │  donut │ │
│  ┌─────────┐  │  └───────────────────────────────┘ └────────────────────┘ │
│  │ Pulse   │  │  ┌──────────────────────────────────────────────────────┐ │
│  │ Pro  ▸  │  │  │ Traffic by channel   ▉ ▉ ▉ ▉ ▉ ▉ ▉  (stacked bars)  │ │
│  └─────────┘  │  └──────────────────────────────────────────────────────┘ │
└───────────────┴──────────────────────────────────────────────────────────┘
```

> Prefer a live look? Run the app (below) — it starts on the Overview page and
> the theme toggle is in the top-right.

---

## Getting started

### Prerequisites

- **Node.js 18+** and npm.

### Install & run

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

### npm scripts

| Script                  | What it does                                  |
| ----------------------- | --------------------------------------------- |
| `npm run dev`           | Start Vite dev server with HMR                |
| `npm run build`         | Production build to `dist/`                   |
| `npm run preview`       | Serve the built `dist/` locally               |
| `npm test`              | Run the full test suite once                  |
| `npm run test:watch`    | Run tests in watch mode                       |
| `npm run test:coverage` | Run tests and emit a coverage report          |
| `npm run lint`          | Lint the codebase with ESLint                 |

---

## Testing

The suite uses **Vitest** with **React Testing Library** in a **jsdom**
environment.

```bash
npm test
```

```
 ✓ src/test/table.test.js        (15 tests)   pure table logic: search / sort / paginate
 ✓ src/test/format.test.js       (21 tests)   number, currency, percent & date formatters
 ✓ src/test/mockService.test.js  ( 7 tests)   deterministic data service contract
 ✓ src/test/DataTable.test.jsx   ( 6 tests)   search, pagination, sorting, a11y state
 ✓ src/test/ThemeProvider.test.jsx (4 tests)  theme switching + persistence
 ✓ src/test/StatTile.test.jsx    ( 6 tests)   value formatting + good/bad delta tone
 ✓ src/test/Badge.test.jsx       ( 4 tests)   badge + status-pill tones

 Test Files  7 passed (7)
      Tests  63 passed (63)
```

The heavy lifting (searching, sorting, pagination, formatting) lives in pure
functions under `src/utils/`, so it is validated independently of React and
reused by the components with confidence.

---

## Wiring up a real API

`src/data/mockService.js` is the single integration seam. Every function already
returns a `Promise`, so replacing the mock with real network calls is
mechanical:

```js
// Before (bundled mock)
export function getUsers() {
  return delay(allUsers());
}

// After (real backend)
export async function getUsers(params) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/users?${new URLSearchParams(params)}`
  );
  if (!res.ok) throw new Error(`Users request failed: ${res.status}`);
  return res.json();
}
```

Set `VITE_API_BASE_URL` in a `.env` file (see `.env.example`). No component
changes are required — the pages consume the service through the `useAsync`
hook.

---

## Project structure

```
react-analytics-dashboard/
├── index.html                  # App entry; applies persisted theme pre-paint
├── vite.config.js              # Vite + Vitest configuration
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                # Root render: Router + ThemeProvider
    ├── App.jsx                 # Route table
    ├── components/
    │   ├── AppLayout.jsx       # Sidebar + topbar shell (Outlet)
    │   ├── Sidebar.jsx         # Primary nav (drawer on mobile)
    │   ├── Topbar.jsx          # Page header + account utilities
    │   ├── Card.jsx            # Base surface primitive
    │   ├── StatTile.jsx        # KPI tile with delta + sparkline
    │   ├── Sparkline.jsx       # Inline SVG trend line
    │   ├── ChartPanel.jsx      # Card wrapper for Recharts + legend
    │   ├── DataTable.jsx       # Search + sort + paginate grid
    │   ├── Badge.jsx           # Badge + StatusPill
    │   ├── Avatar.jsx          # Deterministic monogram avatar
    │   ├── Switch.jsx          # Accessible toggle
    │   ├── ThemeToggle.jsx     # Light/dark segmented control
    │   ├── Icon.jsx            # Inline SVG icon set
    │   └── chart/              # Shared chart theme + tooltip
    ├── pages/
    │   ├── Overview.jsx        # KPIs + charts
    │   ├── Users.jsx           # Users data table
    │   ├── Settings.jsx        # Profile / appearance / notifications
    │   └── NotFound.jsx
    ├── data/
    │   └── mockService.js      # API-ready mock data service
    ├── hooks/
    │   └── useAsync.js         # Load state helper
    ├── theme/
    │   └── ThemeProvider.jsx   # Theme context + localStorage
    ├── utils/
    │   ├── format.js           # Number / currency / date formatters
    │   └── table.js            # Search / sort / paginate helpers
    ├── styles/
    │   ├── tokens.css          # Design tokens (both themes)
    │   └── global.css          # Reset + base styles
    └── test/                   # Vitest + RTL suites
```

---

## Design system

Colors are defined once as CSS custom properties in `src/styles/tokens.css` and
consumed by role (`--surface-1`, `--text-primary`, `--series-1` …), so switching
themes only swaps token values. The categorical chart palette uses a **fixed hue
order with dedicated dark-mode steps**, paired with text legends and a custom
tooltip so series identity never depends on color alone — the same discipline
you would apply for colorblind accessibility and print.

---

## License

Released under the **MIT License**. See [LICENSE](./LICENSE).

Copyright (c) 2026 mooceanstudio.
