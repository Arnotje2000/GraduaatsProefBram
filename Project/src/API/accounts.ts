import { Account } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";

export async function getAccounts(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching accounts:', error);
    return [];
  }

  return data;
}

export async function addAccount(account: Account) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('accounts')
    .insert(account);

  if (error) {
    console.error('Error adding account:', error);
    return null;
  }

  return data;
}