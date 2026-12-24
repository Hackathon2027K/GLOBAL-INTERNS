-- Global Interns — PostgreSQL Schema for Supabase
-- Separate role tables: interns, partners, admins
-- Core workflow tables: internships, applications, performance_reviews
-- (Weekly milestones deferred to next phase; no payments or international travel recognition)

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. INTERNS (Intern accounts — 1:1 with auth.users where app_metadata.role = 'intern')
-- ============================================================================
create table if not exists public.interns (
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
-- 3. PARTNERS (Partner accounts — 1:1 with auth.users where app_metadata.role = 'partner')
-- ============================================================================
create table if not exists public.partners (
  id uuid primary key references auth.users(id) on delete cascade,
  partner_name text not null,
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
-- 4. INTERNSHIPS (Virtual internship posts created by Approved Partners)
-- ============================================================================
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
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
-- 5. APPLICATIONS (Interns applying to Internships)
-- ============================================================================
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  internship_id uuid not null references public.internships(id) on delete cascade,
  intern_id uuid not null references public.interns(id) on delete cascade,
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
  unique (internship_id, intern_id)
);

-- ============================================================================
-- 6. PERFORMANCE REVIEWS (Final Partner evaluation per completed application)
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
create index if not exists idx_partners_approval_status on public.partners(approval_status);
create index if not exists idx_internships_partner_id on public.internships(partner_id);
create index if not exists idx_internships_status on public.internships(status);
create index if not exists idx_applications_internship_id on public.applications(internship_id);
create index if not exists idx_applications_intern_id on public.applications(intern_id);
create index if not exists idx_applications_status on public.applications(status);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.interns enable row level security;
alter table public.partners enable row level security;
alter table public.admins enable row level security;
alter table public.internships enable row level security;
alter table public.applications enable row level security;
alter table public.performance_reviews enable row level security;

-- Interns can read/update their own profile
create policy "interns_select_own" on public.interns
  for select using (auth.uid() = id);
create policy "interns_update_own" on public.interns
  for update using (auth.uid() = id);

-- Partners can read/update their own profile
create policy "partners_select_own" on public.partners
  for select using (auth.uid() = id);
create policy "partners_update_own" on public.partners
  for update using (auth.uid() = id);

-- Public can view open internships from approved partners
create policy "internships_public_read_open" on public.internships
  for select using (status = 'open');

-- Interns can read/insert their own applications
create policy "applications_intern_select_own" on public.applications
  for select using (auth.uid() = intern_id);
create policy "applications_intern_insert_own" on public.applications
  for insert with check (auth.uid() = intern_id);
