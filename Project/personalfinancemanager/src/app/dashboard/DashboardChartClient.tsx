"use client";
import MonthlyIncomeExpenseBarChart from '@/components/charts/MonthlyIncomeExpenseBarChart';

interface Transaction {
  amount: number;
  date: string;
}

export default function DashboardChartClient({ transactions }: { transactions: Transaction[] }) {
  return <MonthlyIncomeExpenseBarChart transactions={transactions} />;
} 