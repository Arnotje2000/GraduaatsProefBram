import { Transaction } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";

export async function getTransactions(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      category:categories(
        id,
        name,
        color:colors(name, hex_value),
        icon:icons(name, path)
      ),
      type:types(
        id,
        name,
        description
      ),
      paymentMethod:payment_methods(
        id,
        name,
        card_number,
        provider:providers(
          id,
          name
        ),
        account:accounts(
          id,
          name
        )
      )
    `)
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }

  return data;
}

export async function getPaymentMethods() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('payment_methods')
    .select('id, name');

  if (error) {
    console.error('Error fetching payment methods:', error);
    return [];
  }

  return data;
}

