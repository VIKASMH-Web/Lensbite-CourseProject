# LensBite — SE&WT Course Project

Full-stack AI-powered nutrition & interactive Indian culinary web application built with React, Vite, Tailwind CSS, Three.js (`@designcodeio/threeui`), GSAP, Express.js, and SQLite.

## Project Structure

- `frontend/` — React + Vite client application (port `3000`)
  - `/` — Scroll-scrubbed Indian Food Atelier hero & showcase
  - `/library` — 3D Interactive Nutrition Library bookshelf (`complete-shelf-v2.html` + custom book covers)
  - `/dashboard`, `/scanner`, `/meals`, `/nutrition`, `/hydration`, `/fasting`, `/recipes`, `/history` — Health & Nutrition Suite
  - `/about`, `/features`, `/how-it-works`, `/technology` — Product pages
- `backend/` — Express + SQLite REST API server (port `5050`)
- `docs/` — Architecture, frame scans, and ER Diagrams:
  - `docs/lensbite-chen-er-diagram.png` / `.svg` (Chen notation ER Diagram)
  - `docs/lensbite-relational-er-diagram.png` / `.svg` (Relational box-style schema diagram)
- `threeui_source/` — 3D bookshelf source templates
- `start.sh` — Single-command launcher for both backend and frontend

## Quick Start (Recommended)

From the project root directory, run:

```bash
./start.sh
```

`start.sh` automatically installs missing `node_modules` (if freshly cloned), clears stale processes on ports `5050` / `3000`, and starts both the Express API and Vite frontend.

Then open **http://localhost:3000/** in your browser.

## Manual Start (Two Terminals)

### 1. Start the Backend Server
```bash
cd backend
npm install   # only needed on first run
npm start
```
Backend runs at `http://localhost:5050` (health check: `http://localhost:5050/api/health`).

### 2. Start the Frontend Dev Server
```bash
cd frontend
npm install   # only needed on first run
npm run dev
```
Frontend runs at `http://localhost:3000` (with `/api` proxied to `http://localhost:5050`).

## Production Build
```bash
cd frontend
npm run build
```
