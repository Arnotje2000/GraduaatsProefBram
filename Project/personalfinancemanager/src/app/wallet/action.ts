"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Account } from "@/types/database.types"

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function getAccountsForUser() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  
  if (!userData?.user) {
    return [];
  }

  return await getAccounts(userData.user.id);
}

interface PaymentMethod {
  id: string;
  name: string;
  card_number: string;
  provider: {
    icon: {
      path: string;
      name: string;
    }
  }
}

export async function getAvailablePaymentMethods(): Promise<PaymentMethod[]> {
  const supabase = await createClient();
  
  try {
    const { data: methods, error } = await supabase
      .from('payment_methods')
      .select(`
        id,
        name,
        card_number,
        provider:providers (
          icon:icons (
            path,
            name
          )
        )
      `)
      .is('account_id', null)
      .returns<PaymentMethod[]>();

    if (error) {
      console.error('Error fetching available payment methods:', error);
      throw error;
    }

    return methods || [];
  } catch (error) {
    console.error('Error in getAvailablePaymentMethods:', error);
    throw error;
  }
}

export async function updateAccount(accountId: string, data: {
  name: string
  balance: number
  payment_method_ids: string[]
}) {
  const supabase = await createClient()

  try {
    // Update account name and balance
    const { error: accountError } = await supabase
      .from('accounts')
      .update({
        name: data.name,
        balance: data.balance,
        updated_at: new Date().toISOString()
      })
      .eq('id', accountId)

    if (accountError) {
      console.error('Error updating account:', accountError)
      throw accountError
    }

    // Get current payment methods for this account
    const { data: currentMethods, error: getCurrentError } = await supabase
      .from('payment_methods')
      .select('id')
      .eq('account_id', accountId)

    if (getCurrentError) {
      console.error('Error getting current payment methods:', getCurrentError)
      throw getCurrentError
    }

    // Unlink removed payment methods (set account_id to null)
    const removedMethodIds = currentMethods
      .map(method => method.id)
      .filter(id => !data.payment_method_ids.includes(id))

    if (removedMethodIds.length > 0) {
      const { error: unlinkError } = await supabase
        .from('payment_methods')
        .update({ account_id: null })
        .in('id', removedMethodIds)

      if (unlinkError) {
        console.error('Error unlinking payment methods:', unlinkError)
        throw unlinkError
      }
    }

    // Link new payment methods to this account
    const newMethodIds = data.payment_method_ids
      .filter(id => !currentMethods.map(m => m.id).includes(id))

    if (newMethodIds.length > 0) {
      const { error: linkError } = await supabase
        .from('payment_methods')
        .update({ account_id: accountId })
        .in('id', newMethodIds)

      if (linkError) {
        console.error('Error linking payment methods:', linkError)
        throw linkError
      }
    }

    return { success: true }
  } catch (error) {
    console.error('Error in updateAccount:', error)
    throw error
  }
}

export async function createPaymentMethod(data: {
  card_number: string;
  provider_id: string;
  account_id: string;
}) {
  const supabase = await createClient();

  try {
    const { data: newMethod, error } = await supabase
      .from('payment_methods')
      .insert({
        card_number: data.card_number,
        provider_id: data.provider_id,
        account_id: data.account_id,
        name: `${data.provider_id === 'd2d4caa8-f128-4c3d-af5e-0ff8189d6f31' ? 'Visa' : 'Mastercard'} Card`
      })
      .select(`
        id,
        name,
        card_number,
        provider:providers (
          icon:icons (
            path,
            name
          )
        )
      `)
      .single();

    if (error) {
      console.error('Error creating payment method:', error);
      throw error;
    }

    return newMethod;
  } catch (error) {
    console.error('Error in createPaymentMethod:', error);
    throw error;
  }
}

export async function createAccount(data: {
  name: string;
  type_id: string;
  currency_id: string;
  balance: number;
  payment_method_ids: string[];
}) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  
  if (!userData?.user) {
    throw new Error('User not authenticated');
  }

  try {
    // Create the account
    const { data: account, error: accountError } = await supabase
      .from('accounts')
      .insert({
        name: data.name,
        type_id: data.type_id,
        currency_id: data.currency_id,
        balance: data.balance,
        user_id: userData.user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (accountError) {
      console.error('Error creating account:', accountError);
      throw accountError;
    }

    // Link payment methods if any are provided
    if (data.payment_method_ids.length > 0) {
      const { error: linkError } = await supabase
        .from('payment_methods')
        .update({ account_id: account.id })
        .in('id', data.payment_method_ids);

      if (linkError) {
        console.error('Error linking payment methods:', linkError);
        throw linkError;
      }
    }

    return account;
  } catch (error) {
    console.error('Error in createAccount:', error);
    throw error;
  }
}

export async function getAccountTypes() {
  const supabase = await createClient();
  
  try {
    const { data: types, error } = await supabase
      .from('types')
      .select('id, name, description')
      .eq('entity_type', 'account')
      .order('name');

    if (error) {
      console.error('Error fetching account types:', error);
      throw error;
    }

    return types || [];
  } catch (error) {
    console.error('Error in getAccountTypes:', error);
    throw error;
  }
}

export async function getAccounts(userId: string) {
  const supabase = await createClient()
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
    .order('created_at', { ascending: true })

  if (error) {
    return []
  }

  return data
}

export async function getAccountsWithTransactions(userId: string) {
  const supabase = await createClient()
  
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
    .order('created_at', { ascending: true })

  if (accountsError) {
    return []
  }

  type Transaction = {
    id: string
    amount: number
    description: string
    date: string
    payment_method_id: string
  }

  type PaymentMethod = {
    id: string
    name: string
    transactions?: Transaction[]
  }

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
  }))
}

