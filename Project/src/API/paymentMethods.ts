import { createClient } from "@/utils/supabase/server";
import { PaymentMethod } from "@/types/database.types";
export async function getPaymentMethods(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('payment_methods')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching payment methods:', error);
    return [];
  }

  return data;
}

export async function getPaymentMethodsByAccount(userId: string): Promise<Record<string, { card_number: string, provider: string }>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('payment_methods')
    .select('id, account_id, card_number, provider')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching payment methods by account:', error);
    return {};
  }

  // Create a map of account_id to payment method details
  const paymentMethodsByAccount = data.reduce((acc: Record<string, { card_number: string, provider: string }>, method) => {
    acc[method.account_id] = {
      card_number: method.card_number,
      provider: method.provider
    };
    return acc;
  }, {});

  return paymentMethodsByAccount;
}

export async function addPaymentMethod(paymentMethod: PaymentMethod) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('payment_methods')
    .insert(paymentMethod);

  if (error) {
    console.error('Error adding payment method:', error);
    return null;
  }

  return data;
}