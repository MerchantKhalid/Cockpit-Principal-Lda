-- ONLY if you already ran the OLD neon-setup.sql (without countries). Run once.
alter table applicants add column if not exists country text not null default 'Others';
alter table applicants add column if not exists country_other text;
alter table applicants drop constraint if exists applicants_country_check;
alter table applicants add constraint applicants_country_check check (country in ('Romania','Portugal','Others'));
