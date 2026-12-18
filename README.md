# Kloudspot — Crowd Management System

A responsive single-page dashboard for monitoring live venue occupancy, footfall trends, visitor dwell time, gender demographics, visit-level entry/exit logs, and real-time Socket.IO alerts.

Built with **React**, **JavaScript**, **Bootstrap 5 (React-Bootstrap)**, **Chart.js**, and **Socket.IO Client**.

## Features

- **JWT Authentication (`/login`)**
  - Email and password login with show/hide password toggle and inline error states
  - Protected dashboard and entries routes with automatic redirect on unauthorized/expired sessions
- **Overview Dashboard (`/dashboard`)**
  - Multi-site selector (`GET /api/sites`) and time-range selector (`Today`, `Last 24 Hours`, `Last 7 Days`, `Custom Date`)
  - **KPI Summary Cards:** Live Occupancy (Socket.IO real-time updates), Total Footfall, and Average Dwell Time with period-over-period comparison indicators
  - **Visualizations:** Hourly Occupancy timeline chart, Male vs. Female Demographics timeline chart, and Gender Split donut chart
  - **Zone Breakdown & Live Alerts:** Real-time per-zone occupancy progress bars and live movement alert stream
- **Crowd Entries (`/entries`)**
  - Server-paginated visit-level table (`POST /api/analytics/entry-exit`) displaying visitor name, gender, zone & severity, entry time, exit time (`Still Inside` indicator for active visits), and dwell duration
  - Quick filtering by visitor/zone, gender, and inside/exited status, plus configurable page size
- **Real-Time Socket.IO Integration**
  - Subscribes to `live_occupancy` and `alert` events with live status indicator and slide-over Alerts drawer

## Tech Stack

- **Framework:** React 19 + Vite (JavaScript)
- **UI & Styling:** Bootstrap 5 + React-Bootstrap + Bootstrap Icons
- **Charts:** Chart.js + `react-chartjs-2`
- **Routing:** React Router v7
- **Real-Time:** `socket.io-client`

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: copy `.env.example` to `.env` if you want to customize the API/Socket URLs (defaults to `https://hiring-dev.internal.kloudspot.com`).
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Staging Test Accounts

Use either of the following staging credentials to sign in:

| Email | Password |
| --- | --- |
| `test@test.com` | `1234567890` |
| `dummy@example.com` | `1234567890` |

## Deployment

Includes `vercel.json` and `netlify.toml` SPA fallback rewrites so client-side routes (`/login`, `/dashboard`, `/entries`) work cleanly on reload.
