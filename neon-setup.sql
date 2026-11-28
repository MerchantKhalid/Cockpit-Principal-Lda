-- NEW DATABASE: run this once in Neon (SQL Editor > paste > Run).
create table applicants (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  country text not null default 'Others' check (country in ('Romania','Portugal','Others')),
  country_other text,
  name text not null,
  email text,
  phone text,
  payment_option text,
  reference_name text,
  reference_contact text,
  status text not null default 'New',
  total numeric,
  paid numeric,
  currency text default 'BDT',
  notes text
);
create table applicant_files (
  applicant_id uuid not null references applicants(id) on delete cascade,
  kind text not null check (kind in ('passport','photo','police')),
  mime text not null,
  data bytea not null,
  created_at timestamptz not null default now(),
  primary key (applicant_id, kind)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references applicants(id) on delete cascade,
  amount numeric not null check (amount > 0),
  kind text not null default 'Installment',
  paid_on date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);
