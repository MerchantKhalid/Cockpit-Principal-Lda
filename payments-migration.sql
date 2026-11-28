-- Run once if you already created the tables earlier (adds the payment history).
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references applicants(id) on delete cascade,
  amount numeric not null check (amount > 0),
  kind text not null default 'Installment',
  paid_on date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);
-- Keep money already recorded in "paid": turn it into one payment entry.
insert into payments (applicant_id, amount, kind, note)
select id, paid, coalesce(payment_option,'Installment'), 'Earlier recorded amount' from applicants
where coalesce(paid,0) > 0 and not exists (select 1 from payments p where p.applicant_id = applicants.id);
