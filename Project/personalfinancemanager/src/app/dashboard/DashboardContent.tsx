import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/dashboard-sidebar";
import TopBar from "@/components/bars/topBar";
import { getTransactionsForUser } from "@/app/transactions/action";
import { getBudgetsForUser } from "@/app/budgets/action";
import { getAccountsWithTransactions } from "@/API/WalletPage";
import DashboardChartClient from './DashboardChartClient';
import DashboardNavButton from '@/components/dashboard/DashboardNavButton';
import { getSubscriptionsForUser } from '@/app/subscriptions/action';
import SpendingByCategoryBar from './SpendingByCategoryBar';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default async function DashboardContent() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/login");
  }

  const fullName = data.user.user_metadata.full_name;
  const firstName = data.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = data.user.user_metadata.avatar_url;

  // Fetch data from different sections
  const transactions = await getTransactionsForUser();
  const budgets = await getBudgetsForUser();
  const accounts = await getAccountsWithTransactions(data.user.id);
  const subscriptions = await getSubscriptionsForUser();

  // Calculate total balance from all accounts
  const totalBalance = accounts.reduce((sum, account) => sum + (account.balance || 0), 0);

  // Calculate total budget amount
  const totalBudgetAmount = budgets.reduce((sum, budget) => sum + (budget.amount || 0), 0);

  // Filter transacties van de huidige maand
  const now = new Date();
  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  // Dynamische maandnaam voor grafiek-titel
  const monthName = now.toLocaleString('nl-NL', { month: 'long' });

  // Sorteer en pak de laatste 5 transacties van deze maand
  const lastFiveTransactions = [...currentMonthTransactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="dashboard" />
      <div className="ml-64 flex-1 bg-gray-50 overflow-hidden">
        <TopBar firstName={firstName} currentPage="dashboard"/>
        <div className="p-6 flex flex-col h-[calc(100vh-4rem)] gap-6 overflow-hidden">
          {/* Info Cards */}
          <div className="grid grid-cols-3 gap-4 mb-1">
            <Card variant="totalBalance" hover="none" className="mb-0">
              <CardContent className="p-6 flex flex-col justify-between h-full">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-semibold text-gray-900">Totaal Saldo</h2>
                  <DashboardNavButton href="/wallet" title="Ga naar portemonnee" />
                </div>
                <p className="text-2xl font-bold text-green-600">€{totalBalance.toLocaleString('nl-NL', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}</p>
              </CardContent>
            </Card>
            <Card className="mb-0">
              <CardContent className="p-6 flex flex-col justify-between h-full">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-semibold text-gray-900">Totaal Budget</h2>
                  <DashboardNavButton href="/budgets" title="Ga naar budgetten" />
                </div>
                <p className="text-2xl font-bold text-blue-600">€{totalBudgetAmount.toLocaleString('nl-NL', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}</p>
              </CardContent>
            </Card>
            <Card className="mb-0">
              <CardContent className="p-6 flex flex-col justify-between h-full">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-semibold text-gray-900">Aantal Abonnementen</h2>
                  <DashboardNavButton href="/subscriptions" title="Ga naar abonnementen" />
                </div>
                <p className="text-2xl font-bold text-indigo-600">{subscriptions.length}</p>
              </CardContent>
            </Card>
          </div>
          {/* Uitgaven per categorie bar chart */}
          <Card className="w-full mb-1">
            <CardContent className="p-4 pb-0">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Uitgaven per categorie in {monthName}</h2>
            <SpendingByCategoryBar transactions={transactions} />
            </CardContent>
          </Card>
          {/* Onderste rij: transacties deze maand & grafiek */}
          <div className="flex flex-1 gap-6 min-h-0 overflow-hidden">
            {/* Transacties deze maand */}
            <Link href="/transactions" className="flex-1 min-h-0 cursor-pointer group" style={{ textDecoration: 'none' }}>
              <Card className="flex-1 flex flex-col min-h-0 hover:shadow-lg transition-shadow">
                <CardContent className="p-4 pb-0 flex-1 flex flex-col min-h-0">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Transacties in {monthName}</h2>
                  </div>
                  <div className="pt-0 overflow-y-auto flex-1 min-h-0">
                    <div className="space-y-2">
                      {lastFiveTransactions.length === 0 && (
                        <p className="text-gray-400 text-sm">Geen transacties deze maand.</p>
                      )}
                      {lastFiveTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex justify-between items-center border-b pb-2">
                          <p className="font-medium w-1/4 truncate text-gray-500 text-sm">{transaction.description}</p>
                          <p className="text-gray-400 w-1/4 text-sm">
                            {new Date(transaction.date).toLocaleDateString('nl-NL', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </p>
                          <p className={`font-semibold w-1/4 text-right text-sm ${transaction.type_id === '562090fd-6827-4d09-acad-7246dddd1261' ? 'text-green-600' : 'text-red-600'}`}>
                            {transaction.amount < 0 ? '-' : ''}€{Math.abs(transaction.amount).toLocaleString('nl-NL', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            {/* Grafiek */}
            <Link href="/dashboard" className="flex-1 min-h-0 cursor-pointer group" style={{ textDecoration: 'none' }}>
              <Card className="flex-1 flex flex-col min-h-0 h-full hover:shadow-lg transition-shadow">
                <CardContent className="flex-1 flex flex-col min-h-0 h-full p-0">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 p-4 pb-0">Inkomsten en uitgaven in {monthName}</h2>
                  <div className="flex-1 min-h-0 h-full p-0 m-0">
                    <DashboardChartClient transactions={transactions} subscriptions={subscriptions} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 