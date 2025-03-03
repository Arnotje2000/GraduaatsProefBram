-- Test Data for Personal Finance Manager
-- This script assumes the database schema is already created
-- Replace the user_id with your actual user ID if different
-- Current user_id: 1842b4c2-6de9-44c3-8d2e-51f8a222252b

-- Insert test categories
INSERT INTO public.categories (
    id, user_id, name, description, color, icon, parent_category_id, is_income
) VALUES 
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Groceries', 'Food and household items', '#4CAF50', '🛒', null, false),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Salary', 'Monthly income', '#2196F3', '💰', null, true),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Entertainment', 'Movies, games, etc.', '#9C27B0', '🎮', null, false),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Transportation', 'Public transport and fuel', '#FF9800', '🚗', null, false);

-- Insert test accounts
INSERT INTO public.accounts (
    id, user_id, name, type, currency, initial_balance, current_balance, is_active, icon
) VALUES 
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Main Checking', 'checking', 'EUR', 1000.00, 2500.00, true, '💳'),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Savings', 'savings', 'EUR', 5000.00, 7500.00, true, '🏦'),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Credit Card', 'credit_card', 'EUR', 0.00, -500.00, true, '💳');

-- Insert payment methods for each account
INSERT INTO public.payment_methods (
    user_id, account_id, name, type, provider, last_four_digits, is_default, icon
)
SELECT 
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
    end as last_four_digits,
    case 
        when a.type = 'checking' then true
        else false
    end as is_default,
    a.icon
from public.accounts a
where a.user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b';

-- Insert transactions
WITH account_data AS (
  SELECT a.id as account_id, pm.id as payment_method_id 
  FROM accounts a 
  JOIN payment_methods pm ON a.id = pm.account_id
  WHERE a.user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b'
  AND a.name = 'Main Checking'
  LIMIT 1
),
category_data AS (
  SELECT id, name 
  FROM categories 
  WHERE user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b'
)
INSERT INTO public.transactions (
  id, user_id, account_id, category_id, amount, description, 
  date, type, status, payment_method_id
)
SELECT 
  uuid_generate_v4(),
  '1842b4c2-6de9-44c3-8d2e-51f8a222252b',
  ad.account_id,
  c.id,
  amount,
  description,
  date::timestamp with time zone,
  type,
  status,
  ad.payment_method_id
FROM account_data ad
CROSS JOIN (
  VALUES 
    (3000.00, 'Monthly Salary', '2024-03-01 09:00:00+00', 'income', 'cleared', 'Salary'),
    (150.75, 'Grocery Shopping', '2024-03-02 15:30:00+00', 'expense', 'cleared', 'Groceries'),
    (49.99, 'Netflix Subscription', '2024-03-03 12:00:00+00', 'expense', 'pending', 'Entertainment'),
    (45.00, 'Gas Station', '2024-03-04 18:20:00+00', 'expense', 'cleared', 'Transportation')
) AS t(amount, description, date, type, status, category_name)
LEFT JOIN category_data c ON c.name = t.category_name;

-- Insert recurring transactions
WITH account_data AS (
  SELECT a.id as account_id
  FROM accounts a 
  WHERE a.user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b'
  AND a.name = 'Main Checking'
  LIMIT 1
),
category_data AS (
  SELECT id 
  FROM categories 
  WHERE user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b'
  AND name = 'Entertainment'
  LIMIT 1
)
INSERT INTO public.recurring_transactions (
  id, user_id, account_id, category_id, amount, description,
  frequency, start_date, is_active
)
SELECT 
  uuid_generate_v4(),
  '1842b4c2-6de9-44c3-8d2e-51f8a222252b',
  ad.account_id,
  c.id,
  49.99,
  'Netflix Subscription',
  'monthly',
  '2024-01-01 00:00:00+00'::timestamp with time zone,
  true
FROM account_data ad
CROSS JOIN category_data c;

-- Insert budgets
WITH category_data AS (
  SELECT id, name 
  FROM categories 
  WHERE user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b'
  AND name IN ('Groceries', 'Entertainment')
)
INSERT INTO public.budgets (
  id, user_id, category_id, amount, period, start_date, is_active
)
SELECT 
  uuid_generate_v4(),
  '1842b4c2-6de9-44c3-8d2e-51f8a222252b',
  c.id,
  CASE c.name
    WHEN 'Groceries' THEN 500.00
    WHEN 'Entertainment' THEN 200.00
  END,
  'monthly',
  '2024-03-01 00:00:00+00'::timestamp with time zone,
  true
FROM category_data c;
