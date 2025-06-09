-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Currencies table
create table if not exists public.currencies (
    id uuid default uuid_generate_v4() primary key,
    code text not null unique,
    name text not null,
    symbol text not null
);

-- Colors table
create table if not exists public.colors (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    hex_value text not null
);

-- Icons table
create table if not exists public.icons (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    path text not null,
    entity_type text not null check (entity_type in ('category', 'account', 'payment_method'))
);

-- Providers table
create table if not exists public.providers (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    description text,
    icon_id uuid references public.icons
);

-- Types table
create table if not exists public.types (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    description text,
    entity_type text not null check (entity_type in ('account', 'transaction', 'payment_method'))
);

-- Users table
create table if not exists public.users (
    id uuid references auth.users on delete cascade primary key,
    email text not null unique,
    first_name text not null,
    last_name text not null,
    avatar_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Categories table
create table if not exists public.categories (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    name text not null,
    description text,
    color_id uuid references public.colors,
    icon_id uuid references public.icons,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, name)
);

-- Drop existing tables if they exist
drop table if exists public.subscriptions cascade;
drop table if exists public.transactions cascade;
drop table if exists public.payment_methods cascade;
drop table if exists public.accounts cascade;

-- Accounts table
create table if not exists public.accounts (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    name text not null,
    type_id uuid references public.types not null,
    currency_id uuid references public.currencies not null,
    balance decimal(15,2) not null,
    is_active boolean default true,
    icon_id uuid references public.icons,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, name)
);

-- Payment Methods table
create table if not exists public.payment_methods (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    account_id uuid references public.accounts on delete cascade,
    name text not null,
    card_number text not null,
    type_id uuid references public.types not null,
    provider_id uuid references public.providers not null,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Transactions table
create table if not exists public.transactions (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    account_id uuid references public.accounts on delete cascade,
    category_id uuid references public.categories on delete set null,
    amount decimal(15,2) not null,
    description text,
    date timestamp with time zone not null,
    type_id uuid references public.types not null,
    is_recurring boolean default false,
    recurrence_frequency text check (recurrence_frequency in ('daily', 'weekly', 'monthly', 'yearly')),
    status text not null default 'not_paid_yet' check (status in ('not_paid_yet', 'completed')),
    payment_method_id uuid references public.payment_methods on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Subscriptions table
create table if not exists public.subscriptions (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    transaction_id uuid references public.transactions on delete cascade,
    name text not null,
    description text,
    amount decimal(15,2) not null,
    frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'yearly')),
    start_date timestamp with time zone not null,
    end_date timestamp with time zone,
    is_active boolean default true,
    category_id uuid references public.categories on delete set null,
    payment_method_id uuid references public.payment_methods on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Budgets table
create table if not exists public.budgets (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    category_id uuid references public.categories on delete set null,
    total_amount decimal(15,2) not null,
    remaining_amount decimal(15,2) not null,
    period text not null check (period in ('weekly', 'monthly', 'yearly')),
    start_date timestamp with time zone not null,
    end_date timestamp with time zone not null,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Migratie voor bestaande data
alter table public.budgets rename column amount to remaining_amount;
alter table public.budgets add column total_amount decimal(15,2);
update public.budgets set total_amount = remaining_amount where total_amount is null;
alter table public.budgets alter column total_amount set not null;

-- Create indexes if they don't exist
do $$ 
begin
    -- Transactions indexes
    if not exists (select 1 from pg_indexes where indexname = 'idx_transactions_user_id') then
        create index idx_transactions_user_id on public.transactions(user_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_transactions_account_id') then
        create index idx_transactions_account_id on public.transactions(account_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_transactions_category_id') then
        create index idx_transactions_category_id on public.transactions(category_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_transactions_date') then
        create index idx_transactions_date on public.transactions(date);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_transactions_payment_method_id') then
        create index idx_transactions_payment_method_id on public.transactions(payment_method_id);
    end if;

    -- Budgets indexes
    if not exists (select 1 from pg_indexes where indexname = 'idx_budgets_user_id') then
        create index idx_budgets_user_id on public.budgets(user_id);
    end if;

    -- Categories indexes
    if not exists (select 1 from pg_indexes where indexname = 'idx_categories_user_id') then
        create index idx_categories_user_id on public.categories(user_id);
    end if;

    -- Accounts indexes
    if not exists (select 1 from pg_indexes where indexname = 'idx_accounts_user_id') then
        create index idx_accounts_user_id on public.accounts(user_id);
    end if;

    -- Payment Methods indexes
    if not exists (select 1 from pg_indexes where indexname = 'idx_payment_methods_user_id') then
        create index idx_payment_methods_user_id on public.payment_methods(user_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_payment_methods_account_id') then
        create index idx_payment_methods_account_id on public.payment_methods(account_id);
    end if;

    -- Subscriptions indexes
    if not exists (select 1 from pg_indexes where indexname = 'idx_subscriptions_user_id') then
        create index idx_subscriptions_user_id on public.subscriptions(user_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_subscriptions_transaction_id') then
        create index idx_subscriptions_transaction_id on public.subscriptions(transaction_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_subscriptions_category_id') then
        create index idx_subscriptions_category_id on public.subscriptions(category_id);
    end if;
    if not exists (select 1 from pg_indexes where indexname = 'idx_subscriptions_payment_method_id') then
        create index idx_subscriptions_payment_method_id on public.subscriptions(payment_method_id);
    end if;
end $$;

-- Function voor nieuwe gebruikers
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (
    id, 
    email, 
    first_name, 
    last_name, 
    avatar_url
  )
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'given_name',
      split_part(coalesce(new.raw_user_meta_data->>'full_name', ''), ' ', 1)
    ),
    coalesce(
      new.raw_user_meta_data->>'family_name',
      split_part(coalesce(new.raw_user_meta_data->>'full_name', ''), ' ', 2)
    ),
    coalesce(new.raw_user_meta_data->>'picture', new.raw_user_meta_data->>'avatar_url')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Function voor het updaten van gebruikers
create or replace function public.handle_user_update()
returns trigger as $$
begin
  update public.users
  set
    email = new.email,
    first_name = coalesce(
      new.raw_user_meta_data->>'given_name',
      split_part(coalesce(new.raw_user_meta_data->>'full_name', ''), ' ', 1)
    ),
    last_name = coalesce(
      new.raw_user_meta_data->>'family_name',
      split_part(coalesce(new.raw_user_meta_data->>'full_name', ''), ' ', 2)
    ),
    avatar_url = coalesce(new.raw_user_meta_data->>'picture', new.raw_user_meta_data->>'avatar_url'),
    updated_at = now()
  where id = new.id;
  return new;
end;
$$ language plpgsql security definer;

-- Function voor het verwijderen van gebruikers
create or replace function public.handle_user_delete()
returns trigger as $$
begin
  delete from public.users where id = old.id;
  return old;
end;
$$ language plpgsql security definer;

-- Function voor het updaten van timestamps
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Drop existing triggers
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_updated on auth.users;
drop trigger if exists on_auth_user_deleted on auth.users;
drop trigger if exists set_updated_at on public.users;
drop trigger if exists set_updated_at on public.categories;
drop trigger if exists set_updated_at on public.accounts;
drop trigger if exists set_updated_at on public.transactions;
drop trigger if exists set_updated_at on public.budgets;
drop trigger if exists set_updated_at on public.payment_methods;
drop trigger if exists set_updated_at on public.subscriptions;

-- Create triggers
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.handle_user_update();

create trigger on_auth_user_deleted
  before delete on auth.users
  for each row execute procedure public.handle_user_delete();

create trigger set_updated_at
    before update on public.users
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.categories
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.accounts
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.transactions
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.budgets
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.payment_methods
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.subscriptions
    for each row
    execute function public.handle_updated_at();

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.payment_methods enable row level security;
alter table public.subscriptions enable row level security;

-- Create or replace RLS policies
do $$ 
begin
    -- Users policies
    if not exists (select 1 from pg_policies where tablename = 'users' and policyname = 'Users can view their own data') then
        create policy "Users can view their own data" on public.users
            for select using (auth.uid() = id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'users' and policyname = 'Users can update their own data') then
        create policy "Users can update their own data" on public.users
            for update using (auth.uid() = id);
    end if;

    -- Categories policies
    if not exists (select 1 from pg_policies where tablename = 'categories' and policyname = 'Users can view their own categories') then
        create policy "Users can view their own categories" on public.categories
            for select using (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'categories' and policyname = 'Users can insert their own categories') then
        create policy "Users can insert their own categories" on public.categories
            for insert with check (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'categories' and policyname = 'Users can update their own categories') then
        create policy "Users can update their own categories" on public.categories
            for update using (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'categories' and policyname = 'Users can delete their own categories') then
        create policy "Users can delete their own categories" on public.categories
            for delete using (auth.uid() = user_id);
    end if;

    -- Accounts policies
    if not exists (select 1 from pg_policies where tablename = 'accounts' and policyname = 'Users can view their own accounts') then
        create policy "Users can view their own accounts" on public.accounts
            for select using (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'accounts' and policyname = 'Users can manage their own accounts') then
        create policy "Users can manage their own accounts" on public.accounts
            for all using (auth.uid() = user_id);
    end if;

    -- Transactions policies
    if not exists (select 1 from pg_policies where tablename = 'transactions' and policyname = 'Users can view their own transactions') then
        create policy "Users can view their own transactions" on public.transactions
            for select using (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'transactions' and policyname = 'Users can manage their own transactions') then
        create policy "Users can manage their own transactions" on public.transactions
            for all using (auth.uid() = user_id);
    end if;

    -- Subscriptions policies
    if not exists (select 1 from pg_policies where tablename = 'subscriptions' and policyname = 'Users can view their own subscriptions') then
        create policy "Users can view their own subscriptions" on public.subscriptions
            for select using (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'subscriptions' and policyname = 'Users can insert their own subscriptions') then
        create policy "Users can insert their own subscriptions" on public.subscriptions
            for insert with check (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'subscriptions' and policyname = 'Users can update their own subscriptions') then
        create policy "Users can update their own subscriptions" on public.subscriptions
            for update using (auth.uid() = user_id);
    end if;
    if not exists (select 1 from pg_policies where tablename = 'subscriptions' and policyname = 'Users can delete their own subscriptions') then
        create policy "Users can delete their own subscriptions" on public.subscriptions
            for delete using (auth.uid() = user_id);
    end if;
end $$;
