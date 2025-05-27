insert into public.types (id, name, description, entity_type) values
(uuid_generate_v4(), 'Savings', 'Savings Account', 'account'),
(uuid_generate_v4(), 'Checking', 'Checking Account', 'account'),
(uuid_generate_v4(), 'Income', 'Income Transaction', 'transaction'),
(uuid_generate_v4(), 'Expense', 'Expense Transaction', 'transaction');