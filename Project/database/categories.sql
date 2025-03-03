-- Insert categories for Bram
INSERT INTO public.categories (
    id, user_id, name, description, color, icon, parent_category_id, is_income
) VALUES 
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Groceries', 'Food and household items', '#4CAF50', '🛒', null, false),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Salary', 'Monthly income', '#2196F3', '💰', null, true),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Entertainment', 'Movies, games, etc.', '#9C27B0', '🎮', null, false),
    (uuid_generate_v4(), '1842b4c2-6de9-44c3-8d2e-51f8a222252b', 'Transportation', 'Public transport and fuel', '#FF9800', '🚗', null, false);