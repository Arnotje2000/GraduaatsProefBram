-- Insert budgets for Bram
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