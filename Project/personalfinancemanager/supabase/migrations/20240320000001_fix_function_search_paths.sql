-- Fix search path for update_remaining_amount
CREATE OR REPLACE FUNCTION public.update_remaining_amount()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$;

-- Fix search path for update_all_budgets_remaining
CREATE OR REPLACE FUNCTION public.update_all_budgets_remaining()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$;

-- Fix search path for after_transaction_change_update_budgets
CREATE OR REPLACE FUNCTION public.after_transaction_change_update_budgets()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$;

-- Fix search path for handle_updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$;

-- Fix search path for handle_user_delete
CREATE OR REPLACE FUNCTION public.handle_user_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$;

-- Fix search path for handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$;

-- Fix search path for handle_user_update
CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ... existing function body ...
END;
$$; 