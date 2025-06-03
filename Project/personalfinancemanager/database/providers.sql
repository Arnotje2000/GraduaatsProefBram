insert into public.providers (id, name, description, icon_id) values
(uuid_generate_v4(), 'Visa', 'Visa creditcard provider', (select id from public.icons where name = 'Kredietkaart')),
(uuid_generate_v4(), 'Mastercard', 'Mastercard creditcard provider', (select id from public.icons where name = 'Kredietkaart')),
(uuid_generate_v4(), 'KBC', 'KBC Bank', (select id from public.icons where name = 'Bank')),
(uuid_generate_v4(), 'ING', 'ING Bank', (select id from public.icons where name = 'Bank')),
(uuid_generate_v4(), 'Rabobank', 'Rabobank', (select id from public.icons where name = 'Bank')),
(uuid_generate_v4(), 'ABN AMRO', 'ABN AMRO Bank', (select id from public.icons where name = 'Bank'));