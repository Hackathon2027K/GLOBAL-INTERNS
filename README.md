# Global Interns — Decoupled Virtual Internship Platform

**Global Interns** connects **Students**, **Admin-Approved Companies**, and **Admins** in a structured virtual internship workflow using a decoupled two-app architecture so web and future iOS/Android apps share the same REST JSON API.

## Tech Stack
- **Frontend (`/frontend`):** React.js (Vite + TypeScript) + Tailwind CSS + React Router + Supabase Auth (client-side auth only; zero direct DB queries)
- **Backend (`/backend`):** **Nuxt 3 (Nitro Server Engine)** configured strictly as a **headless REST API** (`pages: false`, `server/api/v1/...`)
- **Database & Auth:** PostgreSQL via **Supabase** + Supabase Auth
- **Deployment Target:** Vercel (separate deployments for `/frontend` and `/backend`)

---

## Repository Structure
```text
global-interns/
├── backend/                     # Nuxt 3 Headless REST API (Port 3000)
│   ├── server/
│   │   ├── middleware/cors.ts
│   │   ├── utils/
│   │   │   ├── response.ts
│   │   │   ├── store.ts
│   │   │   └── supabase.ts
│   │   └── api/v1/
│   │       ├── health.get.ts
│   │       ├── auth/
│   │       ├── internships/
│   │       ├── applications/
│   │       ├── milestones/
│   │       ├── reviews/
│   │       └── admin/
│   ├── nuxt.config.ts
│   └── .env.example
│
├── frontend/                    # React.js + Vite + Tailwind CSS (Port 5173)
│   ├── src/
│   │   ├── services/api.ts
│   │   ├── lib/supabase.ts
│   │   ├── context/AuthContext.tsx
│   │   ├── components/
│   │   └── pages/
│   └── .env.example
│
└── supabase/schema.sql          # PostgreSQL tables for Supabase
```

---

## Local Development

### 1. Start the Nuxt 3 Headless REST API (`/backend`, Port 3000)
```powershell
cd backend
cp .env.example .env
npm install
npm run dev
```
The API will be available at `http://localhost:3000/api/v1` (verify with `GET http://localhost:3000/api/v1/health`).

### 2. Start the React Frontend (`/frontend`, Port 5173)
In a second terminal:
```powershell
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Supabase Setup (Optional for Local Prototype)
The backend runs out-of-the-box with an in-memory prototype store and demo role login (`student`, `company`, `admin`). To connect live Supabase Auth & PostgreSQL:
1. Run `supabase/schema.sql` in your Supabase SQL Editor.
2. Fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`.
3. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env`.
