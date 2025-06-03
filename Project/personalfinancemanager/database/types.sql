-- Account types
insert into public.types (id, name, description, entity_type) values
(uuid_generate_v4(), 'Spaarrekening', 'Rekening voor het sparen van geld', 'account'),
(uuid_generate_v4(), 'Zichtrekening', 'Dagelijkse bankrekening voor transacties', 'account'),
(uuid_generate_v4(), 'Beleggingsrekening', 'Rekening voor het beleggen van geld', 'account');

-- Transaction types
insert into public.types (id, name, description, entity_type) values
(uuid_generate_v4(), 'Inkomen', 'Geld dat binnenkomt', 'transaction'),
(uuid_generate_v4(), 'Uitgave', 'Geld dat uitgaat', 'transaction'),
(uuid_generate_v4(), 'Overboeking', 'Geld overboeken tussen rekeningen', 'transaction');

-- Payment method types
insert into public.types (id, name, description, entity_type) values
(uuid_generate_v4(), 'Debetkaart', 'Bankpas voor dagelijks gebruik', 'payment_method'),
(uuid_generate_v4(), 'Kredietkaart', 'Kredietkaart voor aankopen op krediet', 'payment_method'),
(uuid_generate_v4(), 'Contant', 'Contante betalingen', 'payment_method');