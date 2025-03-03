-- Insert recurring transactions for Bram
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