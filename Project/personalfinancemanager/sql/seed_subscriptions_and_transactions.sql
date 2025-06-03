-- 1. Verwijder bestaande data
DELETE FROM transactions;
DELETE FROM subscriptions;

-- 2. Voeg subscriptions toe (alleen voor zichtrekening)
INSERT INTO subscriptions (
    user_id,
    name,
    description,
    amount,
    frequency,
    start_date,
    category_id,
    payment_method_id,
    created_at
)
VALUES
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 'Netflix', 'Netflix abonnement', 13.99, 'monthly', '2024-01-01', '84c149bb-1ab0-4652-953d-93ced96c77c5', '1cb5b443-5685-46af-90c5-5c533c6949f3', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 'Disney+', 'Disney+ abonnement', 9.99, 'monthly', '2024-01-01', '84c149bb-1ab0-4652-953d-93ced96c77c5', '1cb5b443-5685-46af-90c5-5c533c6949f3', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 'Elektriciteit', 'Maandelijkse elektriciteitsrekening', 75.00, 'monthly', '2024-01-01', '8df17dc2-0f92-4788-9050-13e1376e41be', '1cb5b443-5685-46af-90c5-5c533c6949f3', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 'Spotify', 'Spotify Premium', 10.99, 'monthly', '2024-01-01', '84c149bb-1ab0-4652-953d-93ced96c77c5', '1cb5b443-5685-46af-90c5-5c533c6949f3', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 'Internet', 'Internet abonnement', 45.00, 'monthly', '2024-01-01', '8df17dc2-0f92-4788-9050-13e1376e41be', '1cb5b443-5685-46af-90c5-5c533c6949f3', NOW());

-- 3. Voeg voor elke subscription maandelijkse transactions toe (alleen voor zichtrekening)
-- Netflix
INSERT INTO transactions (
    user_id,
    amount,
    date,
    description,
    category_id,
    account_id,
    payment_method_id,
    type_id,
    subscription_id,
    created_at
)
VALUES
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-01-05', 'Netflix januari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-02-05', 'Netflix februari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-03-05', 'Netflix maart', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-04-05', 'Netflix april', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-05-05', 'Netflix mei', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-06-05', 'Netflix juni', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-07-05', 'Netflix juli', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-08-05', 'Netflix augustus', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-09-05', 'Netflix september', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-10-05', 'Netflix oktober', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-11-05', 'Netflix november', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2024-12-05', 'Netflix december', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2025-01-05', 'Netflix januari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2025-02-05', 'Netflix februari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2025-03-05', 'Netflix maart', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2025-04-05', 'Netflix april', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2025-05-05', 'Netflix mei', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 13.99, '2025-06-05', 'Netflix juni', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Netflix'), NOW());

-- Disney+
INSERT INTO transactions (
    user_id,
    amount,
    date,
    description,
    category_id,
    account_id,
    payment_method_id,
    type_id,
    subscription_id,
    created_at
)
VALUES
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-02-10', 'Disney+ februari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-03-10', 'Disney+ maart', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-04-10', 'Disney+ april', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-05-10', 'Disney+ mei', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-06-10', 'Disney+ juni', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-07-10', 'Disney+ juli', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-08-10', 'Disney+ augustus', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-09-10', 'Disney+ september', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-10-10', 'Disney+ oktober', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-11-10', 'Disney+ november', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2024-12-10', 'Disney+ december', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2025-01-10', 'Disney+ januari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2025-02-10', 'Disney+ februari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2025-03-10', 'Disney+ maart', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2025-04-10', 'Disney+ april', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 9.99, '2025-05-10', 'Disney+ mei', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Disney+'), NOW());

-- Elektriciteit
INSERT INTO transactions (
    user_id,
    amount,
    date,
    description,
    category_id,
    account_id,
    payment_method_id,
    type_id,
    subscription_id,
    created_at
)
VALUES
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 75.00, '2025-02-15', 'Elektriciteit februari', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Elektriciteit'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 75.00, '2025-03-15', 'Elektriciteit maart', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Elektriciteit'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 75.00, '2025-04-15', 'Elektriciteit april', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Elektriciteit'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 75.00, '2025-05-15', 'Elektriciteit mei', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Elektriciteit'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 75.00, '2025-06-15', 'Elektriciteit juni', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Elektriciteit'), NOW());

-- Spotify
INSERT INTO transactions (
    user_id,
    amount,
    date,
    description,
    category_id,
    account_id,
    payment_method_id,
    type_id,
    subscription_id,
    created_at
)
VALUES
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 10.99, '2025-02-20', 'Spotify februari', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Spotify'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 10.99, '2025-03-20', 'Spotify maart', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Spotify'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 10.99, '2025-04-20', 'Spotify april', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Spotify'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 10.99, '2025-05-20', 'Spotify mei', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Spotify'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 10.99, '2025-06-20', 'Spotify juni', '84c149bb-1ab0-4652-953d-93ced96c77c5', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Spotify'), NOW());

-- Internet
INSERT INTO transactions (
    user_id,
    amount,
    date,
    description,
    category_id,
    account_id,
    payment_method_id,
    type_id,
    subscription_id,
    created_at
)
VALUES
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 45.00, '2025-02-25', 'Internet februari', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Internet'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 45.00, '2025-03-25', 'Internet maart', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Internet'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 45.00, '2025-04-25', 'Internet april', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Internet'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 45.00, '2025-05-25', 'Internet mei', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Internet'), NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 45.00, '2025-06-25', 'Internet juni', '8df17dc2-0f92-4788-9050-13e1376e41be', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', (SELECT id FROM subscriptions WHERE name = 'Internet'), NOW());

-- 4. Voeg losse transactions toe met de nieuwe regels voor spaarrekening
INSERT INTO transactions (
    user_id,
    amount,
    date,
    description,
    category_id,
    account_id,
    payment_method_id,
    type_id,
    created_at
)
VALUES
    -- Salaris op zichtrekening
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 1200.00, '2025-06-01', 'Salaris juni', 'def03ae0-9da0-4d17-983c-4876ab774198', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '562090fd-6827-4d09-acad-7246dddd1261', NOW()),
    -- Salaris op spaarrekening
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 1200.00, '2025-06-01', 'Salaris juni', 'def03ae0-9da0-4d17-983c-4876ab774198', '12988dc1-a0ef-4a94-9c20-08c1cd9efdfa', '1cb5b443-5685-46af-90c5-5c533c6949f3', '562090fd-6827-4d09-acad-7246dddd1261', NOW()),
    -- Overboeking van zichtrekening naar spaarrekening
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 500.00, '2025-06-02', 'Overboeking naar spaarrekening', 'def03ae0-9da0-4d17-983c-4876ab774198', '12988dc1-a0ef-4a94-9c20-08c1cd9efdfa', '1cb5b443-5685-46af-90c5-5c533c6949f3', '562090fd-6827-4d09-acad-7246dddd1261', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 500.00, '2025-06-02', 'Overboeking van zichtrekening', 'def03ae0-9da0-4d17-983c-4876ab774198', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    -- Storting via kaart op spaarrekening
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 200.00, '2025-06-03', 'Storting via kaart', 'def03ae0-9da0-4d17-983c-4876ab774198', '12988dc1-a0ef-4a94-9c20-08c1cd9efdfa', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '562090fd-6827-4d09-acad-7246dddd1261', NOW()),
    -- Normale uitgaven op zichtrekening
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 50.00, '2025-06-03', 'Boodschappen', 'f86426b3-412b-44fb-856d-44d310988b84', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 30.00, '2025-06-04', 'Restaurant', 'b2c264b3-64f7-4d5e-9a2a-825b395e2030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 25.00, '2025-06-07', 'Benzine', '409e7631-f72d-4597-b35f-965b51913030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 60.00, '2025-06-08', 'Kleding', 'd6bb39a8-1b8a-4329-8304-68b9756a326e', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 15.00, '2025-06-09', 'Bioscoop', 'b2c264b3-64f7-4d5e-9a2a-825b395e2030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 40.00, '2025-06-12', 'Cadeau', 'b2c264b3-64f7-4d5e-9a2a-825b395e2030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 80.00, '2025-06-13', 'Elektronica', 'b2c264b3-64f7-4d5e-9a2a-825b395e2030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 35.00, '2025-06-14', 'Lunch', 'b2c264b3-64f7-4d5e-9a2a-825b395e2030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 90.00, '2025-06-16', 'Boodschappen', 'f86426b3-412b-44fb-856d-44d310988b84', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 10.00, '2025-06-17', 'Koffie', 'b2c264b3-64f7-4d5e-9a2a-825b395e2030', '9d2001fe-f191-4223-a170-f1f878e9ec69', '1cb5b443-5685-46af-90c5-5c533c6949f3', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()),
    ('c7094328-7ade-40e5-86e0-b4f6aae1c9a9', 70.00, '2025-06-19', 'Boodschappen', 'f86426b3-412b-44fb-856d-44d310988b84', '9d2001fe-f191-4223-a170-f1f878e9ec69', '42f9d25a-d88b-44cf-ba14-8c5b97483166', '00cfb167-2528-4c16-be83-ac57bbe22fd7', NOW()); 