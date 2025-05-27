-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Currencies table
create table public.currencies (
    id uuid default uuid_generate_v4() primary key,
    code text not null unique,
    name text not null,
    symbol text not null
);

-- Colors table
create table public.colors (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    hex_value text not null
);

-- Icons table
create table public.icons (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    path text not null,
    entity_type text not null check (entity_type in ('category', 'account', 'payment_method'))
);

-- Providers table
create table public.providers (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    description text,
    icon_id uuid references public.icons
);

-- Types table
create table public.types (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    description text,
    entity_type text not null check (entity_type in ('account', 'transaction', 'payment_method'))
);

-- Users table
create table public.users (
    id uuid references auth.users on delete cascade primary key,
    email text not null unique,
    first_name text not null,
    last_name text not null,
    avatar_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Categories table
create table public.categories (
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

-- Accounts table
create table public.accounts (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    name text not null,
    type_id uuid references public.types not null,
    currency_id uuid references public.currencies not null,
    initial_balance decimal(15,2) not null,
    is_active boolean default true,
    icon_id uuid references public.icons,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, name)
);

-- Payment Methods table
create table public.payment_methods (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    account_id uuid references public.accounts,
    name text not null,
    card_number text not null,
    type_id uuid references public.types not null,
    provider_id uuid references public.providers not null,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Transactions table
create table public.transactions (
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

-- Budgets table
create table public.budgets (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    category_id uuid references public.categories on delete set null,
    amount decimal(15,2) not null,
    period text not null check (period in ('monthly', 'yearly')),
    start_date timestamp with time zone not null,
    end_date timestamp with time zone not null,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for better query performance
create index idx_transactions_user_id on public.transactions(user_id);
create index idx_transactions_account_id on public.transactions(account_id);
create index idx_transactions_category_id on public.transactions(category_id);
create index idx_transactions_date on public.transactions(date);
create index idx_budgets_user_id on public.budgets(user_id);
create index idx_categories_user_id on public.categories(user_id);
create index idx_accounts_user_id on public.accounts(user_id);
create index idx_payment_methods_user_id on public.payment_methods(user_id);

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

-- Function voor het verwijderen van gebruikers (optioneel, omdat je al cascade delete hebt)
create or replace function public.handle_user_delete()
returns trigger as $$
begin
  delete from public.users where id = old.id;
  return old;
end;
$$ language plpgsql security definer;

-- Trigger voor nieuwe gebruikers
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger voor het updaten van gebruikers
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.handle_user_update();

-- Trigger voor het verwijderen van gebruikers (optioneel)
drop trigger if exists on_auth_user_deleted on auth.users;
create trigger on_auth_user_deleted
  before delete on auth.users
  for each row execute procedure public.handle_user_delete();

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.payment_methods enable row level security;

-- Create RLS policies
create policy "Users can view their own data" on public.users
    for select using (auth.uid() = id);

create policy "Users can update their own data" on public.users
    for update using (auth.uid() = id);

-- Categories policies
create policy "Users can view their own categories" on public.categories
    for select using (auth.uid() = user_id);

create policy "Users can insert their own categories" on public.categories
    for insert with check (auth.uid() = user_id);

create policy "Users can update their own categories" on public.categories
    for update using (auth.uid() = user_id);

create policy "Users can delete their own categories" on public.categories
    for delete using (auth.uid() = user_id);

-- Similar policies for other tables
create policy "Users can view their own accounts" on public.accounts
    for select using (auth.uid() = user_id);

create policy "Users can manage their own accounts" on public.accounts
    for all using (auth.uid() = user_id);

create policy "Users can view their own transactions" on public.transactions
    for select using (auth.uid() = user_id);

create policy "Users can manage their own transactions" on public.transactions
    for all using (auth.uid() = user_id);

-- Functions for automatic updates
create or replace function public.handle_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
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
