-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Users table (extends the default auth.users table)
create table public.users (
    id uuid references auth.users on delete cascade primary key,
    email text not null unique,
    full_name text,
    first_name text,
    last_name text,
    avatar_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    default_currency text not null default 'EUR'
);

-- Categories table for transaction categorization
create table public.categories (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    name text not null,
    description text,
    color text,
    icon text,
    parent_category_id uuid references public.categories(id),
    is_income boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, name)
);

-- Accounts table (bank accounts, credit cards, etc.)
create table public.accounts (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    name text not null,
    type text not null check (type in ('checking', 'savings', 'credit_card', 'investment', 'cash', 'other')),
    currency text not null default 'EUR',
    initial_balance decimal(15,2) default 0,
    current_balance decimal(15,2) default 0,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    icon text,
    unique(user_id, name)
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
    type text not null check (type in ('income', 'expense', 'transfer')),
    status text not null check (status in ('pending', 'cleared', 'reconciled')),
    recurring_transaction_id uuid,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    payment_method_id uuid references public.payment_methods on delete set null
);

-- Recurring Transactions table
create table public.recurring_transactions (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    account_id uuid references public.accounts on delete cascade,
    category_id uuid references public.categories on delete set null,
    amount decimal(15,2) not null,
    description text not null,
    frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'yearly')),
    start_date timestamp with time zone not null,
    end_date timestamp with time zone,
    last_generated timestamp with time zone,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Budgets table
create table public.budgets (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    category_id uuid references public.categories on delete cascade,
    amount decimal(15,2) not null,
    period text not null check (period in ('monthly', 'yearly')),
    start_date timestamp with time zone not null,
    end_date timestamp with time zone,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, category_id, period, start_date)
);

-- Optional: Investment Portfolio table
create table public.investment_portfolios (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    account_id uuid references public.accounts on delete cascade,
    symbol text not null,
    shares decimal(15,6) not null,
    purchase_price decimal(15,2) not null,
    purchase_date timestamp with time zone not null,
    current_price decimal(15,2),
    last_updated timestamp with time zone,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add payment_methods table
create table public.payment_methods (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users on delete cascade,
    account_id uuid references public.accounts on delete cascade,
    name text not null,
    last_four_digits text,
    type text not null check (type in ('credit_card', 'debit_card', 'bank_transfer', 'cash', 'digital_wallet', 'other')),
    provider text not null check (provider in ('visa', 'mastercard', 'amex', 'paypal', 'bank', 'cash', 'other')),
    icon text,
    is_default boolean default false,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, account_id, name)
);

-- Create indexes for better query performance
create index idx_transactions_user_id on public.transactions(user_id);
create index idx_transactions_account_id on public.transactions(account_id);
create index idx_transactions_category_id on public.transactions(category_id);
create index idx_transactions_date on public.transactions(date);
create index idx_recurring_transactions_user_id on public.recurring_transactions(user_id);
create index idx_budgets_user_id on public.budgets(user_id);
create index idx_categories_user_id on public.categories(user_id);
create index idx_accounts_user_id on public.accounts(user_id);
create index idx_payment_methods_user_id on public.payment_methods(user_id);
create index idx_payment_methods_account_id on public.payment_methods(account_id);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.investment_portfolios enable row level security;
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
    before update on public.recurring_transactions
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.budgets
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.investment_portfolios
    for each row
    execute function public.handle_updated_at();

create trigger set_updated_at
    before update on public.payment_methods
    for each row
    execute function public.handle_updated_at();

-- Function to handle new user creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, first_name, last_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    case 
      when new.raw_user_meta_data->>'first_name' is not null then new.raw_user_meta_data->>'first_name'
      when new.raw_user_meta_data->>'given_name' is not null then new.raw_user_meta_data->>'given_name'
      else split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 1)
    end,
    case 
      when new.raw_user_meta_data->>'last_name' is not null then new.raw_user_meta_data->>'last_name'
      when new.raw_user_meta_data->>'family_name' is not null then new.raw_user_meta_data->>'family_name'
      else nullif(split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 2), '')
    end,
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to automatically create a user record when a new auth user is created
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to handle user updates
create or replace function public.handle_user_update()
returns trigger as $$
begin
  update public.users
  set
    email = new.email,
    full_name = coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    first_name = case 
      when new.raw_user_meta_data->>'first_name' is not null then new.raw_user_meta_data->>'first_name'
      when new.raw_user_meta_data->>'given_name' is not null then new.raw_user_meta_data->>'given_name'
      else split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 1)
    end,
    last_name = case 
      when new.raw_user_meta_data->>'last_name' is not null then new.raw_user_meta_data->>'last_name'
      when new.raw_user_meta_data->>'family_name' is not null then new.raw_user_meta_data->>'family_name'
      else nullif(split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 2), '')
    end,
    avatar_url = coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    updated_at = now()
  where id = new.id;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to automatically update user record when auth user is updated
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.handle_user_update();

-- Insert some default payment methods for existing accounts
insert into public.payment_methods (user_id, account_id, name, type, provider, last_four_digits)
select 
    a.user_id,
    a.id as account_id,
    case 
        when a.type = 'credit_card' then 'Credit Card'
        when a.type = 'checking' then 'Debit Card'
        else initcap(a.type)
    end as name,
    case 
        when a.type = 'credit_card' then 'credit_card'
        when a.type = 'checking' then 'debit_card'
        when a.type = 'cash' then 'cash'
        else 'other'
    end as type,
    case 
        when a.type = 'credit_card' then 'visa'
        when a.type = 'checking' then 'bank'
        when a.type = 'cash' then 'cash'
        else 'other'
    end as provider,
    case 
        when a.type in ('credit_card', 'checking') then '0000'
        else null
    end as last_four_digits
from public.accounts a
where not exists (
    select 1 from public.payment_methods pm 
    where pm.account_id = a.id
);
