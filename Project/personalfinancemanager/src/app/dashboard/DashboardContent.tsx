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

  // Get recent transactions (last 5)
  const recentTransactions = transactions.slice(0, 5);

  // Calculate total budget amount
  const totalBudgetAmount = budgets.reduce((sum, budget) => sum + (budget.amount || 0), 0);

  return (
    <div className="flex h-screen">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="dashboard" />
      <div className="ml-64 flex-1 bg-gray-50">
        <TopBar firstName={firstName} currentPage="dashboard"/>
        <div className="p-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-gray-900">Totaal Saldo</h2>
                <DashboardNavButton href="/wallet" title="Ga naar portemonnee" />
              </div>
              <p className="text-2xl font-bold text-green-600">€{totalBalance.toLocaleString('nl-NL', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-gray-900">Totaal Budget</h2>
                <DashboardNavButton href="/budgets" title="Ga naar budgetten" />
              </div>
              <p className="text-2xl font-bold text-blue-600">€{totalBudgetAmount.toLocaleString('nl-NL', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Actieve Rekeningen</h2>
              <p className="text-2xl font-bold text-purple-600">{accounts.length}</p>
            </div>
          </div>

          {/* Recent Transactions & Budget Overview naast elkaar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Recent Transactions */}
            <div className="bg-white rounded-lg shadow mb-6 md:mb-0">
              <div className="flex justify-between items-center p-4 pb-0">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Recente Transacties</h2>
                <DashboardNavButton href="/transactions" title="Ga naar transacties" />
              </div>
              <div className="p-4 pt-0">
                <div className="space-y-2">
                  {recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex justify-between items-center border-b pb-2">
                      <p className="font-medium w-1/4 truncate text-gray-500">{transaction.description}</p>
                      <p className="text-gray-400 w-1/4">
                        {new Date(transaction.date).toLocaleDateString('nl-NL', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </p>
                      <p className={`font-semibold w-1/4 text-right ${transaction.type_id === '562090fd-6827-4d09-acad-7246dddd1261' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.amount < 0 ? '-' : ''}€{Math.abs(transaction.amount).toLocaleString('nl-NL', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Budget Overview */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Budget Overzicht</h2>
                <div className="space-y-2">
                  {budgets.slice(0, 3).map((budget) => (
                    <div key={budget.id} className="flex justify-between items-center border-b pb-2">
                      <p className="text-gray-500 w-1/4">{budget.category?.name || '-'}</p>
                      <p className="text-gray-400 w-1/4">{budget.period === 'monthly' ? 'Maandelijks' : 'Jaarlijks'}</p>
                      <p className="font-semibold w-1/6 text-right text-blue-600">€{budget.amount.toLocaleString('nl-NL', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Grafiek onderaan over de volledige breedte */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Inkomsten en Uitgaven per Maand</h2>
              <DashboardChartClient transactions={transactions} subscriptions={subscriptions} />
            </div>
          </div>
        </div>
        {/* Grafiek onderaan */}
        
      </div>
    </div>
  );
} 