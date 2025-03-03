-- Insert accounts for Bram
INSERT INTO public.accounts (
    id, user_id, name, type, currency, initial_balance, current_balance, is_active, icon
) VALUES 
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Main Checking', 'checking', 'EUR', 1000.00, 2500.00, true, '💳'),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Savings', 'savings', 'EUR', 5000.00, 7500.00, true, '🏦'),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Credit Card', 'credit_card', 'EUR', 0.00, -500.00, true, '💳');