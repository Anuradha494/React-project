# PulsePoll — Online Polling Application

An interactive React polling system where users can select options, submit/change/retract votes, create custom single- or multi-select polls, and watch voting percentages update dynamically with animated bar and donut charts.

## Features

- **Interactive Voting & Dynamic Percentages**: Select one (single-choice) or multiple options (multi-select), submit your vote, and instantly see animated percentage bars recalculate with exact vote counts and `tabular-nums` alignment.
- **Change or Undo Votes**: Update your choice or retract your vote at any time on active polls — percentages adjust immediately.
- **Create Custom Polls**: Add a question, optional description, category, single/multi-select mode, and 2–8 unique options with validation.
- **Detailed Poll View & Charts**: Toggle between sorted horizontal **Bar** results and an interactive pure-SVG **Donut** chart with hover highlights, lead margin, and leader insights.
- **Live Vote Simulation**: Test dynamic real-time percentage updates with **+1 Vote** or the **Auto Stream** toggle (simulates incoming votes every 1.6s) and inspect the recent activity feed.
- **Search, Filter & Sort**: Filter by category, status (`Active`, `Closed`, `Voted by me`), and sort by most votes, newest first, or active first.
- **Analytics Overview**: View aggregate vote counts, votes by category, your participation rate, and most active polls.
- **Poll Management & Sharing**: Close/reopen polls, clear votes, delete polls (with inline confirmation), copy shareable hash links (`#poll=<id>`), and reset demo data.
- **Persistent State & Dark Mode**: All polls, user votes, and light/dark theme preferences persist in `localStorage`.

## Tech Stack

- **React 18** + **Vite 6**
- **Lucide React** icons
- Custom CSS design tokens with light/dark theme variables (zero CSS framework bloat)
- Pure SVG interactive donut chart

## Project Structure

```
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── data/
    │   └── seedPolls.js
    ├── utils/
    │   └── pollStats.js
    └── components/
        ├── Header.jsx
        ├── PollCard.jsx
        ├── PollDetailModal.jsx
        ├── CreatePollModal.jsx
        ├── DonutChart.jsx
        ├── AnalyticsView.jsx
        └── Toast.jsx
```

## Getting Started

```bash
npm install
npm run dev
```

On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

To build for production:

```bash
npm run build
npm run preview
```
