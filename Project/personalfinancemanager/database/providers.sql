insert into public.providers (id, name, description, icon_id) values
(uuid_generate_v4(), 'Visa', 'Visa Credit Card', (select id from public.icons where name = 'Credit Card')),
(uuid_generate_v4(), 'MasterCard', 'MasterCard Credit Card', (select id from public.icons where name = 'Credit Card'));