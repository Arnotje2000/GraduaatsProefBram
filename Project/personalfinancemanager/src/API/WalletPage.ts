import { Account } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";

export async function getAccounts(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('accounts')
    .select(`
      *,
      type:types(
        id,
        name,
        description
      ),
      currency:currencies(
        id,
        code,
        symbol
      ),
      icon:icons(
        id,
        name,
        path
      ),
      payment_methods!account_id(
        id,
        name,
        card_number,
        provider:providers(
          id,
          name,
          icon:icons(
            id,
            name,
            path
          )
        )
      )
    `)
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching accounts:', error);
    return [];
  }

  return data;
}

export async function getAccountsWithTransactions(userId: string) {
  const supabase = await createClient();
  
  const { data: accounts, error: accountsError } = await supabase
    .from('accounts')
    .select(`
      *,
      type:types(
        id,
        name,
        description
      ),
      currency:currencies(
        id,
        code,
        symbol
      ),
      icon:icons(
        id,
        name,
        path
      ),
      payment_methods!account_id(
        id,
        name,
        card_number,
        provider:providers(
          id,
          name,
          icon:icons(
            id,
            name,
            path
          )
        ),
        transactions:transactions!payment_method_id(
          id,
          amount,
          description,
          date,
          payment_method_id
        )
      )
    `)
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (accountsError) {
    console.error('Error fetching accounts:', accountsError);
    return [];
  }

  type Transaction = {
    id: string;
    amount: number;
    description: string;
    date: string;
    payment_method_id: string;
  };

  type PaymentMethod = {
    id: string;
    name: string;
    transactions?: Transaction[];
  };

  return accounts?.map(account => ({
    ...account,
    transactions: account.payment_methods?.flatMap((method: PaymentMethod) => 
      method.transactions?.map(transaction => ({
        ...transaction,
        payment_method: {
          id: method.id,
          name: method.name
        }
      })) || []
    ).sort((a: { date: string }, b: { date: string }) => new Date(b.date).getTime() - new Date(a.date).getTime()) || []
  }));
}

