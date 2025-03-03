-- Insert transactions for Bram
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
  'cleared',
  ad.payment_method_id
FROM account_data ad
CROSS JOIN (
  VALUES 
    (1000, 'Salary', '2025-01-01', 'income', 'Salary'),
    (-50, 'Groceries', '2025-01-02', 'expense', 'Food'),
    (-20, 'Gas', '2025-01-03', 'expense', 'Transport'),
    (-15, 'Coffee', '2025-01-04', 'expense', 'Food'),
    (200, 'Freelance Work', '2025-01-05', 'income', 'Freelance'),
    (-100, 'Electricity Bill', '2025-01-06', 'expense', 'Utilities'),
    (-30, 'Internet Bill', '2025-01-07', 'expense', 'Utilities'),
    (-25, 'Dinner', '2025-01-08', 'expense', 'Food'),
    (150, 'Gift', '2025-01-09', 'income', 'Gift'),
    (-60, 'Clothing', '2025-01-10', 'expense', 'Shopping'),
    (-40, 'Movie Night', '2025-01-11', 'expense', 'Entertainment'),
    (500, 'Bonus', '2025-01-12', 'income', 'Salary'),
    (-70, 'Gym Membership', '2025-01-13', 'expense', 'Health'),
    (-10, 'Snacks', '2025-01-14', 'expense', 'Food'),
    (300, 'Stock Dividends', '2025-01-15', 'income', 'Investment'),
    (-200, 'Rent', '2025-01-16', 'expense', 'Housing'),
    (-50, 'Books', '2025-01-17', 'expense', 'Education'),
    (-30, 'Lunch', '2025-01-18', 'expense', 'Food'),
    (100, 'Refund', '2025-01-19', 'income', 'Refund'),
    (-80, 'Concert', '2025-01-20', 'expense', 'Entertainment'),
    (-20, 'Taxi', '2025-01-21', 'expense', 'Transport'),
    (250, 'Freelance Project', '2025-01-22', 'income', 'Freelance'),
    (-90, 'Groceries', '2025-01-23', 'expense', 'Food'),
    (-35, 'Haircut', '2025-01-24', 'expense', 'Personal Care'),
    (400, 'Investment Return', '2025-01-25', 'income', 'Investment'),
    (-120, 'Phone Bill', '2025-01-26', 'expense', 'Utilities'),
    (-45, 'Dinner', '2025-01-27', 'expense', 'Food'),
    (50, 'Gift', '2025-01-28', 'income', 'Gift'),
    (-75, 'Clothing', '2025-01-29', 'expense', 'Shopping'),
    (-55, 'Streaming Subscription', '2025-01-30', 'expense', 'Entertainment'),
    (1000, 'Salary', '2025-02-01', 'income', 'Salary'),
    (-60, 'Groceries', '2025-02-02', 'expense', 'Food'),
    (-25, 'Gas', '2025-02-03', 'expense', 'Transport'),
    (-20, 'Coffee', '2025-02-04', 'expense', 'Food'),
    (150, 'Freelance Work', '2025-02-05', 'income', 'Freelance'),
    (-110, 'Electricity Bill', '2025-02-06', 'expense', 'Utilities'),
    (-35, 'Internet Bill', '2025-02-07', 'expense', 'Utilities'),
    (-30, 'Dinner', '2025-02-08', 'expense', 'Food'),
    (200, 'Gift', '2025-02-09', 'income', 'Gift'),
    (-70, 'Clothing', '2025-02-10', 'expense', 'Shopping'),
    (-50, 'Movie Night', '2025-02-11', 'expense', 'Entertainment'),
    (600, 'Bonus', '2025-02-12', 'income', 'Salary'),
    (-80, 'Gym Membership', '2025-02-13', 'expense', 'Health'),
    (-15, 'Snacks', '2025-02-14', 'expense', 'Food'),
    (350, 'Stock Dividends', '2025-02-15', 'income', 'Investment'),
    (-210, 'Rent', '2025-02-16', 'expense', 'Housing'),
    (-60, 'Books', '2025-02-17', 'expense', 'Education'),
    (-35, 'Lunch', '2025-02-18', 'expense', 'Food'),
    (120, 'Refund', '2025-02-19', 'income', 'Refund'),
    (-90, 'Concert', '2025-02-20', 'expense', 'Entertainment')
) AS t(amount, description, date, type, category_name)
LEFT JOIN category_data c ON c.name = t.category_name;