"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getTransactions as fetchTransactions } from "@/API/TransactionsPage";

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




