-- Drop existing triggers if they exist
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_updated on auth.users;

-- Drop existing functions if they exist
drop function if exists public.handle_new_user();
drop function if exists public.handle_user_update();

-- Function to handle new user creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, first_name, last_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    case 
      when new.raw_user_meta_data->>'first_name' is not null then new.raw_user_meta_data->>'first_name'
      when new.raw_user_meta_data->>'given_name' is not null then new.raw_user_meta_data->>'given_name'
      else split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 1)
    end,
    case 
      when new.raw_user_meta_data->>'last_name' is not null then new.raw_user_meta_data->>'last_name'
      when new.raw_user_meta_data->>'family_name' is not null then new.raw_user_meta_data->>'family_name'
      else nullif(split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 2), '')
    end,
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Function to handle user updates
create or replace function public.handle_user_update()
returns trigger as $$
begin
  update public.users
  set
    email = new.email,
    full_name = coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    first_name = case 
      when new.raw_user_meta_data->>'first_name' is not null then new.raw_user_meta_data->>'first_name'
      when new.raw_user_meta_data->>'given_name' is not null then new.raw_user_meta_data->>'given_name'
      else split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 1)
    end,
    last_name = case 
      when new.raw_user_meta_data->>'last_name' is not null then new.raw_user_meta_data->>'last_name'
      when new.raw_user_meta_data->>'family_name' is not null then new.raw_user_meta_data->>'family_name'
      else nullif(split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 2), '')
    end,
    avatar_url = coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    updated_at = now()
  where id = new.id;
  return new;
end;
$$ language plpgsql security definer;

-- Create trigger for new user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create trigger for user updates
create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.handle_user_update();

-- Add insert policy for users table (needed for the trigger to work)
create policy "Trigger can insert users" on public.users
  for insert
  with check (true);  -- The security definer function will handle this safely

-- Add RLS policy for users to manage their own data
create policy "Users can manage their own data" on public.users
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Handle existing users (if any)
insert into public.users (id, email, full_name, first_name, last_name, avatar_url)
select 
  id,
  email,
  coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'),
  case 
    when raw_user_meta_data->>'first_name' is not null then raw_user_meta_data->>'first_name'
    when raw_user_meta_data->>'given_name' is not null then raw_user_meta_data->>'given_name'
    else split_part(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''), ' ', 1)
  end,
  case 
    when raw_user_meta_data->>'last_name' is not null then raw_user_meta_data->>'last_name'
    when raw_user_meta_data->>'family_name' is not null then raw_user_meta_data->>'family_name'
    else nullif(split_part(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''), ' ', 2), '')
  end,
  coalesce(raw_user_meta_data->>'avatar_url', raw_user_meta_data->>'picture')
from auth.users
where id not in (select id from public.users)
on conflict (id) do nothing; 