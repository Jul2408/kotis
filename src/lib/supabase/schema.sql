-- =====================================================================
-- KOTIS ÉPARGNE — Schéma SQL complet Supabase (PostgreSQL + RLS)
-- =====================================================================

create extension if not exists "uuid-ossp";

-- Trigger générique updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text,
  city text not null default 'Yaoundé',
  cobac_number text not null default 'N°BK-YAO-019',
  kyc_level integer not null default 1 check (kyc_level between 0 and 3),
  avatar_url text,
  monthly_savings_target bigint not null default 100000 check (monthly_savings_target >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- 2. DOSSIERS
create table if not exists public.dossiers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  title text not null,
  category text not null,
  description text,
  color text not null default 'emerald',
  target_amount bigint not null check (target_amount > 0),
  current_amount bigint not null default 0 check (current_amount >= 0),
  due_date date,
  badge text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create index if not exists idx_dossiers_user on public.dossiers(user_id);
drop trigger if exists trg_dossiers_updated_at on public.dossiers;
create trigger trg_dossiers_updated_at
  before update on public.dossiers
  for each row execute function public.handle_updated_at();

-- 3. TIRELIRES
create table if not exists public.tirelires (
  id uuid primary key default uuid_generate_v4(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  target_amount bigint not null check (target_amount > 0),
  current_amount bigint not null default 0 check (current_amount >= 0),
  monthly_auto bigint not null default 0 check (monthly_auto >= 0),
  due_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'locked')),
  lock_date date,
  savings_mode text not null default 'objectif' check (savings_mode in ('flexible', 'objectif', 'bloquee')),
  interest_rate numeric(5,2) not null default 4.00,
  last_deposit_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (dossier_id, slug)
);

create index if not exists idx_tirelires_user on public.tirelires(user_id);
create index if not exists idx_tirelires_dossier on public.tirelires(dossier_id);
drop trigger if exists trg_tirelires_updated_at on public.tirelires;
create trigger trg_tirelires_updated_at
  before update on public.tirelires
  for each row execute function public.handle_updated_at();

-- 4. TRANSACTIONS
create table if not exists public.transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tirelire_id uuid references public.tirelires(id) on delete set null,
  dossier_id uuid references public.dossiers(id) on delete set null,
  type text not null check (type in ('deposit', 'withdrawal', 'escrow', 'tontine', 'yield')),
  title text not null,
  amount bigint not null,
  channel text not null check (channel in ('mtn', 'orange', 'wave', 'sequestre')),
  reference text not null unique,
  status text not null default 'pending' check (status in ('confirmed', 'pending', 'rejected', 'failed')),
  operator_ref text,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user on public.transactions(user_id, created_at desc);
create index if not exists idx_transactions_tirelire on public.transactions(tirelire_id);

-- 5. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('ussd', 'quorum', 'sms', 'security', 'reminder', 'yield')),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

-- 6. PUSH SUBSCRIPTIONS
create table if not exists public.push_subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_push_subs_user on public.push_subscriptions(user_id);

-- 7. SALONS D'ÉPARGNE COLLECTIVE / TONTINES
create table if not exists public.salons (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique,
  name text not null,
  admin_id uuid not null references auth.users(id) on delete cascade,
  notaire_id uuid references auth.users(id) on delete set null,
  target_amount bigint not null check (target_amount > 0),
  current_amount bigint not null default 0 check (current_amount >= 0),
  status text not null default 'active' check (status in ('active', 'locked', 'executed', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_salons_admin on public.salons(admin_id);

-- 8. SALON MEMBERS
create table if not exists public.salon_members (
  id uuid primary key default uuid_generate_v4(),
  salon_id uuid not null references public.salons(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  phone text not null,
  role text not null default 'membre' check (role in ('admin', 'membre', 'notaire')),
  contribution bigint not null default 0 check (contribution >= 0),
  status text not null default 'en_attente' check (status in ('scelle', 'en_attente')),
  joined_at timestamptz not null default now()
);

create index if not exists idx_salon_members_salon on public.salon_members(salon_id);

-- 9. SALON VOTES
create table if not exists public.salon_votes (
  id uuid primary key default uuid_generate_v4(),
  salon_id uuid not null references public.salons(id) on delete cascade,
  member_id uuid not null references public.salon_members(id) on delete cascade,
  vote text not null default 'pending' check (vote in ('approve', 'reject', 'pending')),
  voted_at timestamptz not null default now(),
  unique (salon_id, member_id)
);

-- 10. SAVINGS REMINDERS
create table if not exists public.savings_reminders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tirelire_id uuid not null references public.tirelires(id) on delete cascade,
  reminder_type text not null check (reminder_type in ('deadline', 'missed_payment', 'milestone')),
  trigger_days_before integer not null default 7,
  is_active boolean not null default true,
  last_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_reminders_user on public.savings_reminders(user_id);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.dossiers enable row level security;
alter table public.tirelires enable row level security;
alter table public.transactions enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.salons enable row level security;
alter table public.salon_members enable row level security;
alter table public.salon_votes enable row level security;
alter table public.savings_reminders enable row level security;

-- Policies personnelles (user_id = auth.uid())
drop policy if exists "Users view own profile" on public.profiles;
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users manage own dossiers" on public.dossiers;
create policy "Users manage own dossiers" on public.dossiers for all using (auth.uid() = user_id);
drop policy if exists "Users read own tirelires" on public.tirelires;
create policy "Users read own tirelires" on public.tirelires for select using (auth.uid() = user_id);
drop policy if exists "Users create own tirelires" on public.tirelires;
create policy "Users create own tirelires" on public.tirelires for insert with check (auth.uid() = user_id and current_amount = 0);
drop policy if exists "Users read own transactions" on public.transactions;
create policy "Users read own transactions" on public.transactions for select using (auth.uid() = user_id);
drop policy if exists "Users manage own notifications" on public.notifications;
create policy "Users manage own notifications" on public.notifications for all using (auth.uid() = user_id);
drop policy if exists "Users manage own push subs" on public.push_subscriptions;
create policy "Users manage own push subs" on public.push_subscriptions for all using (auth.uid() = user_id);
drop policy if exists "Users manage own reminders" on public.savings_reminders;
create policy "Users manage own reminders" on public.savings_reminders for all using (auth.uid() = user_id);

-- Policies Salons (admin ou membre du salon)
drop policy if exists "Users view salons they belong to" on public.salons;
create policy "Users view salons they belong to" on public.salons
  for select using (
    auth.uid() = admin_id or
    exists (select 1 from public.salon_members m where m.salon_id = id and m.user_id = auth.uid())
  );
drop policy if exists "Admins manage salons" on public.salons;
create policy "Admins manage salons" on public.salons for all using (auth.uid() = admin_id);

drop policy if exists "Members view salon_members" on public.salon_members;
create policy "Members view salon_members" on public.salon_members
  for select using (
    exists (select 1 from public.salons s where s.id = salon_id and s.admin_id = auth.uid())
    or user_id = auth.uid()
  );
drop policy if exists "Admins manage salon_members" on public.salon_members;
create policy "Admins manage salon_members" on public.salon_members
  for all using (
    exists (select 1 from public.salons s where s.id = salon_id and s.admin_id = auth.uid())
  );

drop policy if exists "Members view salon_votes" on public.salon_votes;
create policy "Members view salon_votes" on public.salon_votes
  for select using (
    exists (
      select 1 from public.salon_members m
      where m.salon_id = salon_votes.salon_id and m.user_id = auth.uid()
    )
    or exists (select 1 from public.salons s where s.id = salon_votes.salon_id and s.admin_id = auth.uid())
  );
drop policy if exists "Members cast own vote" on public.salon_votes;
create policy "Members cast own vote" on public.salon_votes
  for all using (
    exists (
      select 1 from public.salon_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
    or exists (select 1 from public.salons s where s.id = salon_votes.salon_id and s.admin_id = auth.uid())
  );

-- =====================================================================
-- TRIGGER CRÉATION PROFIL AUTOMATIQUE À L'INSCRIPTION
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone, email, city)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Membre Kotis'),
    coalesce(new.raw_user_meta_data->>'phone', coalesce(new.phone, '')),
    new.email,
    coalesce(new.raw_user_meta_data->>'city', 'Yaoundé')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- FONCTIONS ATOMIQUES (RPC) POUR DÉPÔTS & RETRAITS
-- =====================================================================
create or replace function public.rpc_deposit_tirelire(
  p_tirelire_id uuid,
  p_amount bigint,
  p_channel text,
  p_reference text
)
returns jsonb as $$
declare
  v_user_id uuid := auth.uid();
  v_dossier_id uuid;
  v_new_balance bigint;
begin
  if v_user_id is null then
    raise exception 'Non authentifié';
  end if;
  if p_amount is null or p_amount < 500 then
    raise exception 'Le montant minimum est de 500 FCFA';
  end if;
  if p_channel not in ('mtn', 'orange', 'wave', 'sequestre') then
    raise exception 'Canal invalide';
  end if;

  select dossier_id, current_amount + p_amount
    into v_dossier_id, v_new_balance
    from public.tirelires
    where id = p_tirelire_id and user_id = v_user_id
    for update;

  if not found then
    raise exception 'Tirelire introuvable';
  end if;

  perform set_config('kotis.internal_rpc', 'true', true);

  update public.tirelires
    set current_amount = v_new_balance,
        last_deposit_at = now()
    where id = p_tirelire_id;

  update public.dossiers
    set current_amount = current_amount + p_amount
    where id = v_dossier_id;

  insert into public.transactions (user_id, tirelire_id, dossier_id, type, title, amount, channel, reference, status)
  values (v_user_id, p_tirelire_id, v_dossier_id, 'deposit', 'Dépôt Mobile Money', p_amount, p_channel, p_reference, 'confirmed');

  return jsonb_build_object('success', true, 'new_balance', v_new_balance);
end;
$$ language plpgsql security definer;

create or replace function public.rpc_withdraw_tirelire(
  p_tirelire_id uuid,
  p_amount bigint,
  p_channel text,
  p_reference text
)
returns jsonb as $$
declare
  v_user_id uuid := auth.uid();
  v_dossier_id uuid;
  v_current bigint;
  v_status text;
  v_new_balance bigint;
begin
  if v_user_id is null then
    raise exception 'Non authentifié';
  end if;
  if p_amount is null or p_amount < 500 then
    raise exception 'Le montant minimum est de 500 FCFA';
  end if;

  select dossier_id, current_amount, status
    into v_dossier_id, v_current, v_status
    from public.tirelires
    where id = p_tirelire_id and user_id = v_user_id
    for update;

  if not found then
    raise exception 'Tirelire introuvable';
  end if;
  if v_status = 'locked' then
    raise exception 'Tirelire verrouillée jusqu''à l''échéance';
  end if;
  if v_current < p_amount then
    raise exception 'Solde insuffisant';
  end if;

  v_new_balance := v_current - p_amount;

  perform set_config('kotis.internal_rpc', 'true', true);

  update public.tirelires
    set current_amount = v_new_balance
    where id = p_tirelire_id;

  update public.dossiers
    set current_amount = greatest(0, current_amount - p_amount)
    where id = v_dossier_id;

  insert into public.transactions (user_id, tirelire_id, dossier_id, type, title, amount, channel, reference, status)
  values (v_user_id, p_tirelire_id, v_dossier_id, 'withdrawal', 'Retrait Mobile Money', -p_amount, p_channel, p_reference, 'confirmed');

  return jsonb_build_object('success', true, 'new_balance', v_new_balance);
end;
$$ language plpgsql security definer;

-- =====================================================================
-- REALTIME PUBLICATION
-- =====================================================================
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.salon_votes;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.transactions;
exception when duplicate_object then null;
end $$;

-- =====================================================================
-- ATOMIC INTERNAL TRANSFER BETWEEN TIRELIRES
-- =====================================================================
create or replace function public.rpc_transfer_tirelire(
  p_from_tirelire_id uuid,
  p_to_tirelire_id uuid,
  p_amount bigint,
  p_reference text
)
returns jsonb as $$
declare
  v_user_id uuid := auth.uid();
  v_from_dossier uuid;
  v_to_dossier uuid;
  v_from_current bigint;
  v_from_status text;
begin
  if v_user_id is null then
    raise exception 'Non authentifié';
  end if;
  if p_from_tirelire_id = p_to_tirelire_id then
    raise exception 'Les tirelires source et destination doivent être différentes';
  end if;
  if p_amount is null or p_amount < 500 then
    raise exception 'Le montant minimum est de 500 FCFA';
  end if;

  select dossier_id, current_amount, status
    into v_from_dossier, v_from_current, v_from_status
    from public.tirelires
    where id = p_from_tirelire_id and user_id = v_user_id
    for update;

  if not found then
    raise exception 'Tirelire source introuvable';
  end if;
  if v_from_status = 'locked' then
    raise exception 'Tirelire source verrouillée jusqu''à l''échéance';
  end if;
  if v_from_current < p_amount then
    raise exception 'Solde insuffisant pour ce virement';
  end if;

  select dossier_id
    into v_to_dossier
    from public.tirelires
    where id = p_to_tirelire_id and user_id = v_user_id
    for update;

  if not found then
    raise exception 'Tirelire destinataire introuvable';
  end if;

  perform set_config('kotis.internal_rpc', 'true', true);

  update public.tirelires set current_amount = current_amount - p_amount where id = p_from_tirelire_id;
  update public.tirelires set current_amount = current_amount + p_amount, last_deposit_at = now() where id = p_to_tirelire_id;

  if v_from_dossier <> v_to_dossier then
    update public.dossiers set current_amount = greatest(0, current_amount - p_amount) where id = v_from_dossier;
    update public.dossiers set current_amount = current_amount + p_amount where id = v_to_dossier;
  end if;

  insert into public.transactions (user_id, tirelire_id, dossier_id, type, title, amount, channel, reference, status)
  values (v_user_id, p_to_tirelire_id, v_to_dossier, 'deposit', 'Virement Inter-Tirelires', p_amount, 'sequestre', p_reference, 'confirmed');

  return jsonb_build_object('success', true);
end;
$$ language plpgsql security definer;

-- =====================================================================
-- SÉCURISATION RLS & PROTECTION DES COLONNES SENSIBLES
-- =====================================================================
drop policy if exists "Users manage own dossiers" on public.dossiers;
drop policy if exists "Users read own dossiers" on public.dossiers;
create policy "Users read own dossiers" on public.dossiers for select using (auth.uid() = user_id);
drop policy if exists "Users insert own dossiers" on public.dossiers;
create policy "Users insert own dossiers" on public.dossiers for insert with check (auth.uid() = user_id and current_amount = 0);
drop policy if exists "Users update own dossier metadata" on public.dossiers;
create policy "Users update own dossier metadata" on public.dossiers for update using (auth.uid() = user_id);

-- Empêcher l'utilisateur de modifier lui-même kyc_level, cobac_number ou dossier.current_amount
create or replace function public.protect_profile_sensitive_columns()
returns trigger as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    new.kyc_level := old.kyc_level;
    new.cobac_number := old.cobac_number;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_protect_profile_cols on public.profiles;
create trigger trg_protect_profile_cols
  before update on public.profiles
  for each row execute function public.protect_profile_sensitive_columns();

create or replace function public.protect_dossier_balance()
returns trigger as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role'
     and current_setting('kotis.internal_rpc', true) is distinct from 'true'
     and pg_trigger_depth() = 1 then
    new.current_amount := old.current_amount;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_protect_dossier_balance on public.dossiers;
create trigger trg_protect_dossier_balance
  before update on public.dossiers
  for each row execute function public.protect_dossier_balance();

create or replace function public.protect_tirelire_balance()
returns trigger as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role'
     and current_setting('kotis.internal_rpc', true) is distinct from 'true'
     and pg_trigger_depth() = 1 then
    new.current_amount := old.current_amount;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_protect_tirelire_balance on public.tirelires;
create trigger trg_protect_tirelire_balance
  before update on public.tirelires
  for each row execute function public.protect_tirelire_balance();

-- Policies manquantes pour CRUD complet et sécurisé
drop policy if exists "Users delete own empty dossiers" on public.dossiers;
create policy "Users delete own empty dossiers" on public.dossiers
  for delete using (auth.uid() = user_id and current_amount = 0);

drop policy if exists "Users update own tirelires" on public.tirelires;
create policy "Users update own tirelires" on public.tirelires
  for update using (auth.uid() = user_id);

drop policy if exists "Users delete own empty tirelires" on public.tirelires;
create policy "Users delete own empty tirelires" on public.tirelires
  for delete using (auth.uid() = user_id and current_amount = 0);

drop policy if exists "Admins update own salons" on public.salons;
create policy "Admins update own salons" on public.salons
  for update using (auth.uid() = admin_id);

-- Salons & Votes : empêcher l'admin de falsifier les votes ou le solde
drop policy if exists "Admins manage salons" on public.salons;
drop policy if exists "Admins create salons" on public.salons;
create policy "Admins create salons" on public.salons for insert with check (auth.uid() = admin_id);

drop policy if exists "Members cast own vote" on public.salon_votes;
create policy "Members cast own vote" on public.salon_votes
  for all using (
    exists (
      select 1 from public.salon_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );

-- =====================================================================
-- COMPENSATION ATOMIQUE EN CAS D'ÉCHEC DE DÉCAISSEMENT CAMPAY
-- =====================================================================
create or replace function public.rpc_refund_failed_withdrawal(
  p_user_id uuid,
  p_tirelire_id uuid,
  p_amount bigint,
  p_reference text
)
returns jsonb as $$
declare
  v_dossier_id uuid;
begin
  select dossier_id into v_dossier_id
    from public.tirelires
    where id = p_tirelire_id and user_id = p_user_id
    for update;

  if found then
    update public.tirelires set current_amount = current_amount + p_amount where id = p_tirelire_id;
    update public.dossiers set current_amount = current_amount + p_amount where id = v_dossier_id;
  end if;

  update public.transactions
    set status = 'failed'
    where reference = p_reference and user_id = p_user_id;

  return jsonb_build_object('refunded', true);
end;
$$ language plpgsql security definer;

-- =====================================================================
-- GRAND LIVRE COMPTABLE (DOUBLE-ENTRY LEDGER) & AUDIT LOGS
-- =====================================================================
create table if not exists public.ledger_accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  account_type text not null check (account_type in ('user_savings', 'escrow_pool', 'kotis_fees', 'campay_settlement')),
  currency text not null default 'XAF',
  balance bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.ledger_entries (
  id uuid primary key default uuid_generate_v4(),
  reference text not null,
  debit_account_id uuid not null references public.ledger_accounts(id),
  credit_account_id uuid not null references public.ledger_accounts(id),
  amount bigint not null check (amount > 0),
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- TOURS DE TONTINE ROTATIFS & RÉCLAMATIONS (SUPPORT TICKETS)
-- =====================================================================
create table if not exists public.tontine_rounds (
  id uuid primary key default uuid_generate_v4(),
  salon_id uuid not null references public.salons(id) on delete cascade,
  round_number integer not null check (round_number > 0),
  beneficiary_name text not null,
  beneficiary_phone text not null,
  due_date date not null,
  amount bigint not null check (amount > 0),
  status text not null default 'scheduled' check (status in ('scheduled', 'paid', 'late')),
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  category text not null check (category in ('depot', 'retrait', 'tontine', 'kyc', 'securite', 'autre')),
  transaction_ref text,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.ledger_accounts enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.audit_logs enable row level security;
alter table public.tontine_rounds enable row level security;
alter table public.support_tickets enable row level security;

drop policy if exists "Users view own ledger accounts" on public.ledger_accounts;
create policy "Users view own ledger accounts" on public.ledger_accounts for select using (auth.uid() = user_id);
drop policy if exists "Users view own audit logs" on public.audit_logs;
create policy "Users view own audit logs" on public.audit_logs for select using (auth.uid() = user_id);
drop policy if exists "Members view tontine rounds" on public.tontine_rounds;
create policy "Members view tontine rounds" on public.tontine_rounds
  for select using (
    exists (select 1 from public.salons s where s.id = salon_id and s.admin_id = auth.uid())
    or exists (select 1 from public.salon_members m where m.salon_id = salon_id and m.user_id = auth.uid())
  );
drop policy if exists "Users manage own support tickets" on public.support_tickets;
create policy "Users manage own support tickets" on public.support_tickets for all using (auth.uid() = user_id);

drop policy if exists "Admins manage tontine rounds" on public.tontine_rounds;
create policy "Admins manage tontine rounds" on public.tontine_rounds
  for all using (
    exists (select 1 from public.salons s where s.id = salon_id and s.admin_id = auth.uid())
  );

drop policy if exists "Users view own ledger entries" on public.ledger_entries;
create policy "Users view own ledger entries" on public.ledger_entries
  for select using (
    exists (
      select 1 from public.ledger_accounts a
      where (a.id = debit_account_id or a.id = credit_account_id)
        and a.user_id = auth.uid()
    )
  );

-- RPC atomique et idempotent pour confirmation webhook Campay
create or replace function public.rpc_confirm_campay_deposit(
  p_reference text,
  p_operator_ref text,
  p_paid_amount bigint,
  p_currency text default 'XAF'
)
returns jsonb as $$
declare
  v_tx public.transactions%rowtype;
  v_dossier_id uuid;
begin
  if upper(coalesce(p_currency, 'XAF')) <> 'XAF' then
    return jsonb_build_object('ok', false, 'reason', 'currency_mismatch');
  end if;

  update public.transactions
    set status = 'confirmed',
        operator_ref = coalesce(p_operator_ref, operator_ref)
    where reference = p_reference
      and type = 'deposit'
      and status = 'pending'
      and amount <= coalesce(p_paid_amount, amount)
    returning * into v_tx;

  if not found then
    return jsonb_build_object('ok', true, 'already_processed_or_invalid', true);
  end if;

  perform set_config('kotis.internal_rpc', 'true', true);

  if v_tx.tirelire_id is not null then
    select dossier_id into v_dossier_id
      from public.tirelires
      where id = v_tx.tirelire_id and user_id = v_tx.user_id
      for update;

    if found then
      update public.tirelires
        set current_amount = current_amount + v_tx.amount,
            last_deposit_at = now()
        where id = v_tx.tirelire_id;

      v_dossier_id := coalesce(v_tx.dossier_id, v_dossier_id);
      if v_dossier_id is not null then
        update public.dossiers
          set current_amount = current_amount + v_tx.amount
          where id = v_dossier_id and user_id = v_tx.user_id;
      end if;
    end if;
  end if;

  insert into public.notifications (user_id, type, title, message, is_read)
  values (
    v_tx.user_id,
    'ussd',
    'Dépôt Mobile Money confirmé',
    format('Votre dépôt de %s FCFA est crédité sur votre coffre.', v_tx.amount),
    false
  );

  insert into public.audit_logs (user_id, action, resource, metadata)
  values (
    v_tx.user_id,
    'deposit_confirmed',
    'transactions',
    jsonb_build_object('reference', p_reference, 'amount', v_tx.amount, 'operator_ref', p_operator_ref)
  );

  return jsonb_build_object('ok', true, 'confirmed', true, 'amount', v_tx.amount);
end;
$$ language plpgsql security definer;

alter table public.profiles add column if not exists is_frozen boolean not null default false;
alter table public.profiles add column if not exists daily_deposit_limit bigint not null default 500000;
alter table public.profiles add column if not exists default_momo text not null default 'mtn';
alter table public.profiles add column if not exists alert_prefs jsonb not null default '{"ussd":true,"sms":true,"email":true}'::jsonb;

-- =====================================================================
-- SESSIONS OUVERTES & APPAREILS CONNECTÉS
-- =====================================================================
create table if not exists public.user_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_key text not null,
  device_label text not null,
  device_type text not null default 'desktop',
  location text not null default 'Cameroun',
  ip_address text,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, session_key)
);

alter table public.user_sessions enable row level security;
drop policy if exists "Users manage own sessions" on public.user_sessions;
create policy "Users manage own sessions" on public.user_sessions for all using (auth.uid() = user_id);

-- =====================================================================
-- SUPER ADMIN ROLE & REALTIME ADMIN TABLES
-- =====================================================================
alter table public.profiles add column if not exists role text not null default 'user' check (role in ('user', 'admin', 'super_admin'));

create or replace function public.protect_profile_sensitive_columns()
returns trigger as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    new.kyc_level := old.kyc_level;
    new.cobac_number := old.cobac_number;
    new.role := old.role;
  end if;
  return new;
end;
$$ language plpgsql;

update public.profiles set role = 'super_admin' where lower(email) = 'mbeleglaurent0@gmail.com';

do $$
begin
  alter publication supabase_realtime add table public.profiles;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.support_tickets;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.salons;
exception when duplicate_object then null;
end $$;
