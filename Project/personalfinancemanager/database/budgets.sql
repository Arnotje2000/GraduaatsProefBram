insert into public.budgets (id, user_id, category_id, amount, start_date, end_date, created_at, updated_at) values
(uuid_generate_v4(), 'c7094328-7ade-40e5-86e0-b4f6aae1c9a9',
 (select id from public.categories where name = 'Boodschappen'),
 400.00, date_trunc('month', now()), date_trunc('month', now() + interval '1 month'),
 now(), now()),
(uuid_generate_v4(), 'c7094328-7ade-40e5-86e0-b4f6aae1c9a9',
 (select id from public.categories where name = 'Nutsbedrijven'),
 200.00, date_trunc('month', now()), date_trunc('month', now() + interval '1 month'),
 now(), now()),
(uuid_generate_v4(), 'c7094328-7ade-40e5-86e0-b4f6aae1c9a9',
 (select id from public.categories where name = 'Vermakelijkheden'),
 100.00, date_trunc('month', now()), date_trunc('month', now() + interval '1 month'),
 now(), now());