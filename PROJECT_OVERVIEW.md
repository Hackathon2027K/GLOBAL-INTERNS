# Global Interns — Project Plan, Tech Stack & User Flow

## 1. Project Overview
**Global Interns** is a virtual internship platform designed to connect **Students (Interns)**, **Companies (Partners)**, and **Admins** in a structured, end-to-end remote internship workflow.

The platform is built as a **decoupled two-app architecture** communicating strictly over a **versioned REST JSON API (`/api/v1/...`)** so that the React web frontend and future mobile apps (iOS/Android) can reuse the exact same backend.

### Scope Boundaries
- **Included:** Virtual/remote internships, Admin company approval, student applications (resume link, bio/skills, GitHub, portfolio links), company selection/rejection, offer & terms acceptance, weekly milestone updates & verification, and final company performance reviews.
- **Excluded (Out of Scope):** Payment/checkout flows and international travel recognition.

---

## 2. Updated Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** (`/frontend`) | **React.js (Vite + TypeScript)** | Single-page application UI on Port `5173` |
| **Styling** | **Tailwind CSS** | Utility-first responsive UI styling |
| **Routing** | **React Router** (`react-router-dom`) | Client-side page routing (`/`, `/login`, `/internships/:id`, role dashboards) |
| **API Client** | **Fetch API** (`src/services/api.ts`) | Centralized REST client using `VITE_API_BASE_URL` + `Authorization: Bearer <token>` |
| **Frontend Auth** | **Supabase Auth** (`@supabase/supabase-js`) | Client-side authentication only (zero direct DB queries from frontend) |
| **Backend** (`/backend`) | **Nuxt 3 (Nitro Server Engine)** | **Headless REST API only** (`pages: false`, `server/api/v1/...`) on Port `3000` |
| **Backend Language** | **TypeScript** | Type-safe Nitro event handlers and response helpers |
| **Database & Auth** | **PostgreSQL via Supabase** + **Supabase Auth** | Persistent relational data + JWT verification & role-based access control (RBAC) |
| **Deployment** | **Vercel** | Separate deployments for `/frontend` and `/backend` |

---

## 3. User Roles (3 Roles Only)
1. **`student` (Intern):** Browses open virtual internships, submits applications, accepts offers & terms when selected, posts weekly milestone updates, and views final performance reviews.
2. **`company` (Partner):** Waits for Admin approval, posts virtual internships, reviews applications (`Select` / `Reject`), verifies weekly milestones, and submits final performance reviews.
3. **`admin` (Platform Admin):** Approves new company accounts and monitors platform-wide metrics (students, companies, active internships, completed internships).

---

## 4. End-to-End User Flow

```text
1. Company Registration & Admin Approval
   Company signs up ──▶ Admin reviews in Admin Overview ──▶ Admin approves Company

2. Internship Posting
   Approved Company posts Virtual Internship (title, description, skills, duration, terms)

3. Student Discovery & Application
   Student searches/filters on Home Page ──▶ Opens Internship Details
   ──▶ Applies with Resume Link, Bio/Skills, GitHub Link & Portfolio Links (Status: submitted)

4. Company Selection
   Company reviews applicant ──▶ Marks "Select" (or "Reject")

5. Offer Acceptance & Enrolment
   Selected Student clicks "Accept Offer & Terms" ──▶ Status becomes "enrolled"

6. Weekly Milestones
   Enrolled Student posts weekly milestone updates ──▶ Company verifies each milestone

7. Final Performance Review
   Company submits Final Performance Review (1–5 Star Rating, Feedback Comment, "Completed" / "Not Completed")
   ──▶ Status becomes "completed" (if Completed)
```

---

## 5. Architecture & Folder Structure

```text
v1/
├── backend/                          # Nuxt 3 Headless REST API (Port 3000)
│   ├── server/
│   │   ├── middleware/cors.ts        # CORS + OPTIONS preflight for web & mobile
│   │   ├── utils/
│   │   │   ├── response.ts           # Standard { success, data, error } JSON helper
│   │   │   ├── store.ts              # In-memory prototype store fallback
│   │   │   └── supabase.ts           # Supabase server client + requireAuth() RBAC
│   │   └── api/v1/
│   │       ├── health.get.ts
│   │       ├── auth/                 # login.post.ts, me.get.ts
│   │       ├── internships/          # index.get.ts, index.post.ts, [id].get.ts
│   │       ├── applications/         # index.get.ts, index.post.ts, [id]/decision.patch.ts, [id]/accept-offer.post.ts
│   │       ├── milestones/           # index.get.ts, index.post.ts, [id]/verify.patch.ts
│   │       ├── reviews/              # index.get.ts, index.post.ts
│   │       └── admin/                # overview.get.ts, companies/[id]/approve.patch.ts
│   ├── nuxt.config.ts                # Headless config (pages: false)
│   └── .env.example
│
├── frontend/                         # React.js + Vite + Tailwind CSS (Port 5173)
│   ├── src/
│   │   ├── services/api.ts           # Fetch wrapper with Bearer JWT
│   │   ├── lib/supabase.ts           # Client-side Supabase Auth only
│   │   ├── context/AuthContext.tsx   # Auth state & role management
│   │   ├── components/               # Navbar, InternshipCard, Footer
│   │   └── pages/                    # HomePage, InternshipDetailPage, LoginPage,
│   │                                 # StudentDashboard, CompanyDashboard, AdminDashboard
│   └── .env.example
│
├── supabase/
│   └── schema.sql                    # PostgreSQL tables (profiles, internships, applications, milestones, performance_reviews)
│
├── README.md                         # Quick-start instructions
└── PROJECT_OVERVIEW.md               # Detailed project plan, tech stack & user flow
```

---

## 6. REST API Endpoints (`/api/v1`)

All endpoints return a consistent JSON envelope:
```json
{
  "success": true,
  "data": {},
  "error": null
}
```

| Method & Endpoint | Role | Description |
| :--- | :--- | :--- |
| `GET /api/v1/health` | Public | API health check |
| `POST /api/v1/auth/login` | Public | Role-based demo login returning JWT token |
| `GET /api/v1/auth/me` | Authenticated | Current authenticated user profile |
| `GET /api/v1/internships?q=&skill=` | Public | List open virtual internships with search/skill filter |
| `GET /api/v1/internships/:id` | Public | Get single internship details & terms |
| `POST /api/v1/internships` | `company` (approved) | Post a new virtual internship |
| `GET /api/v1/applications` | Authenticated | List applications scoped by role |
| `POST /api/v1/applications` | `student` | Submit application with resume, bio, GitHub & portfolio links |
| `PATCH /api/v1/applications/:id/decision` | `company` | Mark applicant `selected` or `rejected` |
| `POST /api/v1/applications/:id/accept-offer` | `student` | Accept offer & terms to become `enrolled` |
| `GET /api/v1/milestones?applicationId=` | Authenticated | List milestone updates for an application |
| `POST /api/v1/milestones` | `student` | Submit weekly milestone update (requires `enrolled`) |
| `PATCH /api/v1/milestones/:id/verify` | `company` | Verify a student's milestone update |
| `GET /api/v1/reviews?applicationId=` | Authenticated | Get final performance review |
| `POST /api/v1/reviews` | `company` | Submit star rating, comment & completion status |
| `GET /api/v1/admin/overview` | `admin` | Platform counts & list of companies |
| `PATCH /api/v1/admin/companies/:id/approve` | `admin` | Approve a pending company account |

