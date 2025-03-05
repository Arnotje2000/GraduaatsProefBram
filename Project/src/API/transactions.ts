import { createClient } from "@/utils/supabase/server";
import { Transaction } from "@/types/database.types";

export async function getTransactions(userId: string) {
  const supabase = await createClient();
  
  try {
    const { data: transactions, error: queryError } = await supabase
      .from('transactions')
      .select(`
        id,
        user_id,
        account_id,
        category_id,
        amount,
        description,
        date,
        type,
        status,
        recurring_transaction_id,
        payment_method_id,
        created_at,
        updated_at,
        accounts!inner (
          currency,
          icon
        ),
        categories!left (
          name,
          color,
          icon
        ),
        payment_methods!left (
          name,
          card_number,
          type,
          provider,
          icon
        )
      `)
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (queryError) {
      console.error('Database query error:', queryError);
      return [];
    }

    if (!transactions) {
      return [];
    }

    return transactions.map(transaction => {
      const account = transaction.accounts as unknown as { currency: string; icon: string };
      const paymentMethod = transaction.payment_methods as unknown as { 
        name: string; 
        card_number: string; 
        type: 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash' | 'digital_wallet' | 'other';
        provider: 'visa' | 'mastercard' | 'amex' | 'paypal' | 'bank' | 'cash' | 'other';
        icon: string; 
      } | null;
      const category = transaction.categories as unknown as { name: string; color: string; icon: string } | null;
      
      return {
        ...transaction,
        currency: account.currency || 'EUR',
        method: paymentMethod ? 
          `${paymentMethod.provider?.toUpperCase()} ${paymentMethod.card_number ? `*${paymentMethod.card_number}` : ''}`.trim() 
          : 'N/A',
        categories: category ? {
          name: category.name,
          color: category.color,
          icon: category.icon
        } : undefined,
        accounts: {
          currency: account.currency,
          icon: account.icon
        },
        payment_methods: paymentMethod ? {
          name: paymentMethod.name,
          card_number: paymentMethod.card_number,
          type: paymentMethod.type,
          provider: paymentMethod.provider,
          icon: paymentMethod.icon
        } : undefined
      };
    });
  } catch (err) {
    console.error('Unexpected error in getTransactions:', err);
    return [];
  }
}

export async function addTransaction(transaction: Transaction) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .insert(transaction);

  if (error) {
    console.error('Error adding transaction:', error);
    return null;
  }

  return data;
}

export async function getTransactionsByDate(userId: string, date: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      accounts (
        currency,
        icon
      ),
      categories (
        name,
        color,
        icon
      ),
      payment_methods (
        name,
        card_number,
        type,
        provider,
        icon
      )
    `)
    .eq('user_id', userId)
    .eq('date', date);

  if (error) {
    console.error('Error fetching transactions by date:', error);
    return [];
  }

  return transformTransactions(data);
}

export async function getTransactionsByDateRange(userId: string, startDate: string, endDate: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      accounts (
        currency,
        icon
      ),
      categories (
        name,
        color,
        icon
      ),
      payment_methods (
        name,
        card_number,
        type,
        provider,
        icon
      )
    `)
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) {
    console.error('Error fetching transactions by date range:', error);
    return [];
  }

  return transformTransactions(data);
}

export async function getTransactionsByCategory(userId: string, categoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      accounts (
        currency,
        icon
      ),
      categories (
        name,
        color,
        icon
      ),
      payment_methods (
        name,
        card_number,
        type,
        provider,
        icon
      )
    `)
    .eq('user_id', userId)
    .eq('category_id', categoryId);

  if (error) {
    console.error('Error fetching transactions by category:', error);
    return [];
  }

  return transformTransactions(data);
}

export async function getTransactionsByAmount(userId: string, amount: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      accounts (
        currency,
        icon
      ),
      categories (
        name,
        color,
        icon
      ),
      payment_methods (
        name,
        card_number,
        type,
        provider,
        icon
      )
    `)
    .eq('user_id', userId)
    .eq('amount', amount);

  if (error) {
    console.error('Error fetching transactions by amount:', error);
    return [];
  }

  return transformTransactions(data);
}

// Helper function to transform transaction data
function transformTransactions(data: any[]) {
  return data.map(transaction => ({
    ...transaction,
    currency: transaction.accounts?.currency || 'EUR',
    method: transaction.payment_methods ? 
      `${transaction.payment_methods.provider?.toUpperCase()} ${transaction.payment_methods.card_number ? `*${transaction.payment_methods.card_number}` : ''}`.trim() 
      : 'N/A'
  }));
}