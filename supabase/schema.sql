-- Global Interns — PostgreSQL Schema for Supabase
-- Separate role tables: interns, partners, admins
-- Core workflow tables: internships, applications, performance_reviews
-- Includes international registration fields (country, city, phone, timezone)
-- and subscription-ready columns on partners for future billing integration.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. INTERNS (Intern accounts — 1:1 with auth.users where app_metadata.role = 'intern')
-- ============================================================================
create table if not exists public.interns (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  full_name text not null,
  email text not null unique,
  email_verified boolean not null default false,
  country text not null default 'India',
  country_code text,
  state text,
  city text,
  phone text,
  phone_verified boolean not null default false,
  timezone text,
  preferred_language text,
  university text not null default '',
  degree_program text,
  graduation_year integer,
  skills text[] not null default '{}',
  github_url text,
  portfolio_url text,
  linkedin_url text,
  resume_path text,
  resume_url text,
  kyc_provider text,
  kyc_type text check (kyc_type in ('aadhaar_digilocker', 'passport')),
  kyc_status text not null default 'pending' check (kyc_status in ('pending', 'verified', 'rejected')),
  kyc_reference_id text,
  kyc_number_masked text,
  kyc_issuing_country text,
  kyc_expiry_date date,
  kyc_doc_path text,
  kyc_consent_at timestamptz,
  kyc_verified_at timestamptz,
  kyc_rejection_reason text,
  college_proof_type text check (college_proof_type in ('college_id', 'bonafide_certificate')),
  college_proof_path text,
  created_at timestamptz not null default now()
);

alter table public.interns
  alter column university set default '',
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists email_verified boolean not null default false,
  add column if not exists country text not null default 'India',
  add column if not exists country_code text,
  add column if not exists state text,
  add column if not exists city text,
  add column if not exists phone text,
  add column if not exists phone_verified boolean not null default false,
  add column if not exists timezone text,
  add column if not exists preferred_language text,
  add column if not exists graduation_year integer,
  add column if not exists linkedin_url text,
  add column if not exists resume_path text,
  add column if not exists resume_url text,
  add column if not exists kyc_provider text,
  add column if not exists kyc_type text,
  add column if not exists kyc_status text not null default 'pending',
  add column if not exists kyc_reference_id text,
  add column if not exists kyc_number_masked text,
  add column if not exists kyc_issuing_country text,
  add column if not exists kyc_expiry_date date,
  add column if not exists kyc_doc_path text,
  add column if not exists kyc_consent_at timestamptz,
  add column if not exists kyc_verified_at timestamptz,
  add column if not exists kyc_rejection_reason text,
  add column if not exists college_proof_type text,
  add column if not exists college_proof_path text;

-- ============================================================================
-- 2. ADMINS (Admin accounts — seeded/created by DB admin only; app_metadata.role = 'admin')
-- ============================================================================
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admins drop column if exists department;

-- ============================================================================
-- 3. PARTNERS (Partner accounts — 1:1 with auth.users where app_metadata.role = 'partner')
-- ============================================================================
create table if not exists public.partners (
  id uuid primary key references auth.users(id) on delete cascade,
  partner_name text not null,
  contact_name text not null,
  contact_role text,
  email text not null unique,
  email_verified boolean not null default false,
  country text not null default 'India',
  country_code text,
  state text,
  city text,
  phone text,
  phone_verified boolean not null default false,
  timezone text,
  sector text not null,
  company_size text,
  registration_number text,
  website_url text,
  description text,
  approval_status text not null check (approval_status in ('pending', 'approved', 'rejected')) default 'pending',
  rejection_reason text,
  reviewed_by uuid references public.admins(id) on delete set null,
  reviewed_at timestamptz,
  -- Future subscription architecture columns (no billing active in current version)
  subscription_plan text not null check (subscription_plan in ('free', 'starter', 'growth', 'enterprise')) default 'free',
  subscription_status text not null check (subscription_status in ('active', 'trialing', 'past_due', 'canceled')) default 'active',
  subscription_post_limit integer not null default 5,
  created_at timestamptz not null default now()
);

alter table public.partners
  add column if not exists contact_role text,
  add column if not exists email_verified boolean not null default false,
  add column if not exists country text not null default 'India',
  add column if not exists country_code text,
  add column if not exists state text,
  add column if not exists city text,
  add column if not exists phone text,
  add column if not exists phone_verified boolean not null default false,
  add column if not exists timezone text,
  add column if not exists company_size text,
  add column if not exists registration_number text,
  add column if not exists subscription_plan text not null default 'free' check (subscription_plan in ('free', 'starter', 'growth', 'enterprise')),
  add column if not exists subscription_status text not null default 'active' check (subscription_status in ('active', 'trialing', 'past_due', 'canceled')),
  add column if not exists subscription_post_limit integer not null default 5;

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
  mode text not null default 'Remote',
  eligibility text not null,
  deliverables text[] not null default '{}',
  terms text[] not null default '{}',
  spots_available integer not null default 5,
  deadline date not null,
  status text not null check (status in ('open', 'closed')) default 'open',
  approval_status text not null check (approval_status in ('pending', 'approved', 'rejected')) default 'pending',
  rejection_reason text,
  reviewed_by uuid references public.admins(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.internships
  add column if not exists approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  add column if not exists rejection_reason text,
  add column if not exists reviewed_by uuid references public.admins(id) on delete set null,
  add column if not exists reviewed_at timestamptz;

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
create index if not exists idx_interns_country on public.interns(country);
create index if not exists idx_partners_country on public.partners(country);
create index if not exists idx_partners_approval_status on public.partners(approval_status);
create index if not exists idx_internships_partner_id on public.internships(partner_id);
create index if not exists idx_internships_status on public.internships(status);
create index if not exists idx_internships_approval_status on public.internships(approval_status);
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

drop policy if exists "interns_select_own" on public.interns;
create policy "interns_select_own" on public.interns
  for select using (auth.uid() = id);
drop policy if exists "interns_update_own" on public.interns;
create policy "interns_update_own" on public.interns
  for update using (auth.uid() = id);

drop policy if exists "partners_select_own" on public.partners;
create policy "partners_select_own" on public.partners
  for select using (auth.uid() = id);
drop policy if exists "partners_update_own" on public.partners;
create policy "partners_update_own" on public.partners
  for update using (auth.uid() = id);

drop policy if exists "internships_public_read_open" on public.internships;
create policy "internships_public_read_open" on public.internships
  for select using (status = 'open' and approval_status = 'approved');

drop policy if exists "applications_intern_select_own" on public.applications;
create policy "applications_intern_select_own" on public.applications
  for select using (auth.uid() = intern_id);
drop policy if exists "applications_intern_insert_own" on public.applications;
create policy "applications_intern_insert_own" on public.applications
  for insert with check (auth.uid() = intern_id);

-- ============================================================================
-- TABLE GRANTS (Required for Supabase service_role / sb_secret_* keys)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.internships to anon, authenticated;
grant select, insert, update on public.interns to authenticated;
grant select, insert, update on public.partners to authenticated;
grant select, insert, update on public.applications to authenticated;
grant select on public.performance_reviews to authenticated;

-- Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
