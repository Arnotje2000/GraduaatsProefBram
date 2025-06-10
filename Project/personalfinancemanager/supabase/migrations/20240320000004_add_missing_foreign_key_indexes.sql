-- Add missing indexes for foreign keys

-- accounts table
CREATE INDEX IF NOT EXISTS idx_accounts_currency_id ON public.accounts(currency_id);
CREATE INDEX IF NOT EXISTS idx_accounts_icon_id ON public.accounts(icon_id);
CREATE INDEX IF NOT EXISTS idx_accounts_type_id ON public.accounts(type_id);

-- budgets table
CREATE INDEX IF NOT EXISTS idx_budgets_category_id ON public.budgets(category_id);

-- categories table
CREATE INDEX IF NOT EXISTS idx_categories_color_id ON public.categories(color_id);
CREATE INDEX IF NOT EXISTS idx_categories_icon_id ON public.categories(icon_id);

-- payment_methods table
CREATE INDEX IF NOT EXISTS idx_payment_methods_provider_id ON public.payment_methods(provider_id);
CREATE INDEX IF NOT EXISTS idx_payment_methods_type_id ON public.payment_methods(type_id);

-- providers table
CREATE INDEX IF NOT EXISTS idx_providers_icon_id ON public.providers(icon_id);

-- transactions table
CREATE INDEX IF NOT EXISTS idx_transactions_subscription_id ON public.transactions(subscription_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type_id ON public.transactions(type_id); 