'use server';

import { createClient } from "@/utils/supabase/server";
import { Database } from "@/types/database.types";

export type Subscription = Database['public']['Tables']['subscriptions']['Row'];

export async function getSubscriptionsForUser(): Promise<Subscription[]> {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Not authenticated');
  }

  const { data: subscriptions, error } = await supabase
    .from('subscriptions')
    .select(`
      *,
      transaction:transactions(*),
      category:categories(*),
      paymentMethod:payment_methods(id, name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching subscriptions:', error);
    throw error;
  }

  return subscriptions || [];
}

export async function createSubscription(
  transactionId: string | null,
  name: string,
  description: string | null,
  amount: number,
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
  startDate: string,
  endDate: string | null,
  categoryId: string | null,
  paymentMethodId: string | null
): Promise<Subscription> {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Not authenticated');
  }

  const { data: subscription, error } = await supabase
    .from('subscriptions')
    .insert({
      user_id: user.id,
      transaction_id: transactionId,
      name,
      description,
      amount,
      frequency,
      start_date: startDate,
      end_date: endDate,
      category_id: categoryId,
      payment_method_id: paymentMethodId,
      is_active: true
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }

  return subscription;
}

export async function updateSubscription(
  id: string,
  updates: Partial<Database['public']['Tables']['subscriptions']['Update']>
): Promise<Subscription> {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Not authenticated');
  }

  const { data: subscription, error } = await supabase
    .from('subscriptions')
    .update(updates)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating subscription:', error);
    throw error;
  }

  return subscription;
}

export async function deleteSubscription(id: string): Promise<void> {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Not authenticated');
  }

  const { error } = await supabase
    .from('subscriptions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    console.error('Error deleting subscription:', error);
    throw error;
  }
} 