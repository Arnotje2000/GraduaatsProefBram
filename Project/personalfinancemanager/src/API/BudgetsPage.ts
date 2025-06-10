import { Budget } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";

export async function getBudgets(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(
        id,
        name,
        color:colors(
          name,
          hex_value
        ),
        icon:icons(
          name,
          path
        )
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return [];
  }

  return data;
}

export async function getCategories() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  
  if (!userData?.user) {
    return [];
  }

  const { data, error } = await supabase
    .from('categories')
    .select(`
      *,
      color:colors(
        name,
        hex_value
      ),
      icon:icons(
        name,
        path
      )
    `)
    .eq('user_id', userData.user.id)
    .order('name', { ascending: true });

  if (error) {
    return [];
  }

  return data;
}

export async function getBudgetProgress(budgetId: string) {
  const supabase = await createClient();
  
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return null;
  }
  
  const { data: budget, error: budgetError } = await supabase
    .from('budgets')
    .select('*')
    .eq('id', budgetId)
    .eq('user_id', userData.user.id)
    .single();

  if (budgetError || !budget) {
    return null;
  }

  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userData.user.id)
    .eq('category_id', budget.category_id)
    .gte('date', budget.start_date)
    .lte('date', budget.end_date);

  if (transactionsError) {
    return null;
  }

  const totalSpent = transactions.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);
  const progress = Math.round((totalSpent / budget.amount) * 100);

  return {
    totalSpent: -totalSpent,
    progress: Math.min(progress, 100),
    budgetAmount: budget.amount
  };
}

export async function getBudgetStats(userId: string) {
  const supabase = await createClient();
  
  const { data: budgets, error: budgetsError } = await supabase
    .from('budgets')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true);

  if (budgetsError) {
    return null;
  }

  const categoryIds = budgets.map(budget => budget.category_id).filter(Boolean);
  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('amount, category_id, date')
    .eq('user_id', userId)
    .in('category_id', categoryIds);

  if (transactionsError) {
    return null;
  }

  const budgetStats = budgets.map(budget => {
    const budgetTransactions = transactions.filter(
      transaction => 
        transaction.category_id === budget.category_id &&
        new Date(transaction.date) >= new Date(budget.start_date) &&
        new Date(transaction.date) <= new Date(budget.end_date)
    );

    const totalSpent = budgetTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    const progress = (totalSpent / budget.amount) * 100;

    return {
      budgetId: budget.id,
      categoryId: budget.category_id,
      totalBudget: budget.amount,
      totalSpent,
      progress: Math.min(progress, 100),
      period: budget.period,
      startDate: budget.start_date,
      endDate: budget.end_date
    };
  });

  return budgetStats;
}

export async function getBudgetsProgress(budgetIds: string[]) {
  const supabase = await createClient();
  
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return null;
  }
  
  // Get all budgets
  const { data: budgets, error: budgetsError } = await supabase
    .from('budgets')
    .select('*')
    .in('id', budgetIds)
    .eq('user_id', userData.user.id);

  if (budgetsError || !budgets) {
    return null;
  }

  // Get all transactions for these budgets in one query
  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('amount, category_id, date')
    .eq('user_id', userData.user.id)
    .in('category_id', budgets.map(b => b.category_id));

  if (transactionsError) {
    return null;
  }

  // Calculate progress for each budget
  const progressMap: Record<string, { totalSpent: number; progress: number; budgetAmount: number }> = {};
  
  budgets.forEach(budget => {
    const budgetTransactions = transactions.filter(t => 
      t.category_id === budget.category_id &&
      new Date(t.date) >= new Date(budget.start_date) &&
      new Date(t.date) <= new Date(budget.end_date)
    );

    const totalSpent = budgetTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const progress = Math.round((totalSpent / budget.amount) * 100);

    progressMap[budget.id] = {
      totalSpent: -totalSpent,
      progress: Math.min(progress, 100),
      budgetAmount: budget.amount
    };
  });

  return progressMap;
}
