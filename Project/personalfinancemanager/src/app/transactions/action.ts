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

  return await fetchTransactions(userData.user.id);
}




