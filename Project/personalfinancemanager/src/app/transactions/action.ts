"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Transaction } from "@/types/database.types";

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function getTransactionsForUser() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  
  if (!userData?.user) {
    return [];
  }

  // Fetch transactions with correct joins for account and payment method
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      account:account_id(id, name),
      paymentMethod:payment_methods(id, name),
      category:category_id(id, name, color:color_id(name, hex_value), icon:icon_id(name, path)),
      type:type_id(id, name, description)
    `)
    .eq('user_id', userData.user.id)
    .order('date', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }

  return data;
}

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
    return [];
  }

  return data;
}




