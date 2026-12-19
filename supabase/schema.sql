-- Global Interns — PostgreSQL Schema for Supabase
-- Roles: student, company, admin (No payments, no international travel recognition)

create extension if not exists "pgcrypto";

-- 1. User Profiles (linked to Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('student', 'company', 'admin')) default 'student',
  university text,
  company_sector text,
  company_approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Virtual Internships (posted by Admin-approved companies)
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.profiles(id) on delete cascade,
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

-- 3. Student Applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  internship_id uuid not null references public.internships(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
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

-- 4. Weekly Milestone Updates (submitted by Enrolled students, verified by Companies)
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  week_number integer not null,
  summary text not null,
  artifact_url text,
  verified_by_company boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Final Performance Reviews (submitted by Companies)
create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  completion_status text not null check (completion_status in ('Completed', 'Not Completed')),
  reviewer_name text not null,
  created_at timestamptz not null default now()
);
