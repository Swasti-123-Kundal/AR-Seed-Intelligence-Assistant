# AR Seed Intelligence Assistant

An AgriTech + AI + AR-inspired decision support system that helps farmers evaluate seed packets using camera scanning, weather intelligence, geolocation, and crop suitability analysis.

## Features
- **Seed Packet Scan Simulation:** Simulates detecting crops.
- **AR Dashboard Overlay:** View real-time suitability, water needs, and harvest estimates.
- **Climate Risk System:** Warns about extreme weather conditions.
- **Voice Assistant:** Reads farming recommendations in English and Hindi.
- **Seed Comparison:** Compare potential alternatives side-by-side.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, Framer Motion
- **Backend:** Node.js, Express, MongoDB (configured)

## Getting Started

### Backend
1. `cd backend`
2. `npm install`
3. Edit `.env.example` to `.env` and add your keys (if using real DB/Weather).
4. `npm start` (Runs on port 5000)

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Deployment
- Frontend is configured for Vercel (`vercel.json`).
- Backend is configured for Render (`render.yaml`).
