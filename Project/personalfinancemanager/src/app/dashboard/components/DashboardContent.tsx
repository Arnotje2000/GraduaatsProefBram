'use client';

import InfoCards from './InfoCards';
import SpendingByCategoryBar from './SpendingByCategoryBar';
import DashboardChartClient from './DashboardChartClient';
import RecentTransactions from './RecentTransactions';
import { createClient } from '@/utils/supabase/client';
import { getLastFiveTransactions } from '../utils/dashboardUtils';
import { getTransactionsForUser } from '../../transactions/action';
import { getBudgetsForUser } from '../../budgets/action';
import { getSubscriptionsForUser } from '../../subscriptions/action';
import { getAccounts } from "../../wallet/action";
import { Card, CardContent } from '@/components/ui/card';
import { redirect, useRouter } from 'next/navigation';
import Charts from './Charts';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useEffect, useState } from 'react';
import { Tables } from '@/types/database.types';

type Transaction = Tables<'transactions'>;
type Subscription = Tables<'subscriptions'>;
type Budget = Tables<'budgets'>;
type Account = Tables<'accounts'>;

export default function DashboardContent() {
  const { language } = useLanguage();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient();
        const { data: userData, error: userError } = await supabase.auth.getUser();
        
        if (userError || !userData?.user) {
          router.push('/login');
          return;
        }

        const [transactionsData, subscriptionsData, budgetsData, accountsData] = await Promise.all([
          getTransactionsForUser(),
          getSubscriptionsForUser(),
          getBudgetsForUser(),
          getAccounts(userData.user.id)
        ]);

        setTransactions(JSON.parse(JSON.stringify(transactionsData)));
        setSubscriptions(JSON.parse(JSON.stringify(subscriptionsData)));
        setBudgets(JSON.parse(JSON.stringify(budgetsData)));
        setAccounts(JSON.parse(JSON.stringify(accountsData)));
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) {
    return <div>Loading...</div>;
  }

  // Filter transacties van de huidige maand
  const now = new Date();
  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthName = now.toLocaleString(language === 'nl' ? 'nl-NL' : 'fr-FR', { month: 'long' });

  // Sorteer en pak de laatste 5 transacties van deze maand
  const lastFiveTransactions = [...currentMonthTransactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const translations = {
    nl: {
      expensesByCategory: "Uitgaven per categorie in {month}",
      incomeAndExpenses: "Inkomsten en uitgaven in {month}",
      recentTransactions: "Recente Transacties",
      viewAll: "Bekijk alles"
    },
    fr: {
      expensesByCategory: "Dépenses par catégorie en {month}",
      incomeAndExpenses: "Revenus et dépenses en {month}",
      recentTransactions: "Transactions Récentes",
      viewAll: "Voir tout"
    }
  };

  const t = translations[language];

  return (
    <div className="p-6 flex flex-col h-[calc(100vh-4rem)] gap-6 overflow-hidden">
      {/* Info Cards */}
      <div className="grid grid-cols-3 gap-4 mb-1">
        <InfoCards
          accounts={accounts}
          budgets={budgets}
          subscriptions={subscriptions}
        />
      </div>
      {/* Uitgaven per categorie bar chart */}
      <Card className="w-full mb-1">
        <CardContent className="p-4 pb-0">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">{t.expensesByCategory.replace('{month}', monthName)}</h2>
          <SpendingByCategoryBar transactions={transactions} />
        </CardContent>
      </Card>
      {/* Onderste rij: transacties deze maand & grafiek */}
      <div className="flex flex-1 gap-6 min-h-0 overflow-hidden">
        {/* Transacties deze maand */}
        <Link href="/transactions" className="w-1/2">
          <Card className="h-full hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">{t.recentTransactions}</h2>
                <span className="text-sm text-blue-600 hover:text-blue-800">{t.viewAll}</span>
              </div>
              <div className="space-y-2">
                {lastFiveTransactions.map((transaction) => (
                  <div key={transaction.id} className="flex justify-between items-center border-b pb-2">
                    <p className="font-medium w-1/4 truncate text-gray-500 text-sm">{transaction.description}</p>
                    <p className="text-gray-400 w-1/4 text-sm">
                      {new Date(transaction.date).toLocaleDateString(language === 'nl' ? 'nl-NL' : 'fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </p>
                    <p className={`font-semibold w-1/4 text-right text-sm ${transaction.type_id === '562090fd-6827-4d09-acad-7246dddd1261' ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.amount < 0 ? '-' : ''}€{Math.abs(transaction.amount).toLocaleString(language === 'nl' ? 'nl-NL' : 'fr-FR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </Link>
        {/* Grafiek */}
        <Card className="flex-1 flex flex-col min-h-0 h-full hover:shadow-lg transition-shadow">
          <CardContent className="flex-1 flex flex-col min-h-0 h-full p-0">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 p-4 pb-0">{t.incomeAndExpenses.replace('{month}', monthName)}</h2>
            <div className="flex-1 min-h-0 h-full p-0 m-0">
              <DashboardChartClient transactions={transactions} subscriptions={subscriptions} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 