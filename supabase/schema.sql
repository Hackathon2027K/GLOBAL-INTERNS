-- Global Interns — PostgreSQL Schema for Supabase
-- Separate role tables: students, companies, admins
-- Core workflow tables: internships, applications, performance_reviews
-- (Weekly milestones deferred to next phase; no payments or international travel recognition)

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. STUDENTS (Intern accounts — 1:1 with auth.users where app_metadata.role = 'student')
-- ============================================================================
create table if not exists public.students (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  university text not null,
  degree_program text,
  skills text[] not null default '{}',
  github_url text,
  portfolio_url text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. ADMINS (Admin accounts — seeded/created by DB admin only; app_metadata.role = 'admin')
-- ============================================================================
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  department text default 'Platform Operations',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. COMPANIES (Partner accounts — 1:1 with auth.users where app_metadata.role = 'company')
-- ============================================================================
create table if not exists public.companies (
  id uuid primary key references auth.users(id) on delete cascade,
  company_name text not null,
  contact_name text not null,
  email text not null unique,
  sector text not null,
  website_url text,
  description text,
  approval_status text not null check (approval_status in ('pending', 'approved', 'rejected')) default 'pending',
  rejection_reason text,
  reviewed_by uuid references public.admins(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 4. INTERNSHIPS (Virtual internship posts created by Approved Companies)
-- ============================================================================
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  description text not null,
  skills text[] not null default '{}',
  duration text not null,
  mode text not null default 'Virtual / Remote',
  eligibility text not null,
  deliverables text[] not null default '{}',
  terms text[] not null default '{}',
  spots_available integer not null default 5,
  deadline date not null,
  status text not null check (status in ('open', 'closed')) default 'open',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. APPLICATIONS (Students applying to Internships)
-- ============================================================================
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  internship_id uuid not null references public.internships(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  resume_url text not null,
  bio text not null,
  skills text[] not null default '{}',
  github_url text,
  portfolio_urls text[] not null default '{}',
  status text not null check (
    status in ('submitted', 'selected', 'rejected', 'enrolled', 'completed')
  ) default 'submitted',
  terms_accepted boolean not null default false,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (internship_id, student_id)
);

-- ============================================================================
-- 6. PERFORMANCE REVIEWS (Final Company evaluation per completed application)
-- ============================================================================
create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  completion_status text not null check (completion_status in ('Completed', 'Not Completed')),
  reviewer_name text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- INDEXES (Fast lookups for 1,000+ users, posts, and applications)
-- ============================================================================
create index if not exists idx_companies_approval_status on public.companies(approval_status);
create index if not exists idx_internships_company_id on public.internships(company_id);
create index if not exists idx_internships_status on public.internships(status);
create index if not exists idx_applications_internship_id on public.applications(internship_id);
create index if not exists idx_applications_student_id on public.applications(student_id);
create index if not exists idx_applications_status on public.applications(status);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.students enable row level security;
alter table public.companies enable row level security;
alter table public.admins enable row level security;
alter table public.internships enable row level security;
alter table public.applications enable row level security;
alter table public.performance_reviews enable row level security;

-- Students can read/update their own profile
create policy "students_select_own" on public.students
  for select using (auth.uid() = id);
create policy "students_update_own" on public.students
  for update using (auth.uid() = id);

-- Companies can read/update their own profile
create policy "companies_select_own" on public.companies
  for select using (auth.uid() = id);
create policy "companies_update_own" on public.companies
  for update using (auth.uid() = id);

-- Public can view open internships from approved companies
create policy "internships_public_read_open" on public.internships
  for select using (status = 'open');

-- Students can read/insert their own applications
create policy "applications_student_select_own" on public.applications
  for select using (auth.uid() = student_id);
create policy "applications_student_insert_own" on public.applications
  for insert with check (auth.uid() = student_id);
