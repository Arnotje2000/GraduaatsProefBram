'use client';

import { Card, CardContent } from '@/components/ui/card'
import DashboardNavButton from '@/components/dashboard/DashboardNavButton'
import { Tables } from '@/types/database.types'
import { useLanguage } from '@/contexts/LanguageContext'

type Account = Tables<'accounts'>
type Budget = Tables<'budgets'>
type Subscription = Tables<'subscriptions'>

interface InfoCardsProps {
  accounts: Account[]
  budgets: Budget[]
  subscriptions: Subscription[]
}

export default function InfoCards({ accounts, budgets, subscriptions }: InfoCardsProps) {
  const { language } = useLanguage();
  const totalBalance = accounts.reduce((sum, account) => sum + (account.balance || 0), 0);
  const activeBudgetsCount = budgets.filter(b => b.is_active).length;
  const subscriptionsCount = subscriptions.length;

  const translations = {
    nl: {
      totalBalance: "Totaal Saldo",
      activeBudgets: "Actieve Budgetten",
      subscriptionsCount: "Abonnementen",
      goToWallet: "Ga naar portemonnee",
      goToBudgets: "Ga naar budgetten",
      goToSubscriptions: "Ga naar abonnementen"
    },
    fr: {
      totalBalance: "Solde Total",
      activeBudgets: "Budgets Actifs",
      subscriptionsCount: "Abonnements",
      goToWallet: "Aller au portefeuille",
      goToBudgets: "Aller aux budgets",
      goToSubscriptions: "Aller aux abonnements"
    }
  };

  const t = translations[language];

  return (
    <>
      <Card variant="totalBalance" hover="none" className="mb-0">
        <CardContent className="p-6 flex flex-col justify-between h-full">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold text-gray-900">{t.totalBalance}</h2>
            <DashboardNavButton href="/wallet" title={t.goToWallet} />
          </div>
          <p className="text-2xl font-bold text-green-600">€{totalBalance.toLocaleString(language === 'nl' ? 'nl-NL' : 'fr-FR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}</p>
        </CardContent>
      </Card>
      <Card className="mb-0">
        <CardContent className="p-6 flex flex-col justify-between h-full">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold text-gray-900">{t.activeBudgets}</h2>
            <DashboardNavButton href="/budgets" title={t.goToBudgets} />
          </div>
          <p className="text-2xl font-bold text-blue-600">{activeBudgetsCount}</p>
        </CardContent>
      </Card>
      <Card className="mb-0">
        <CardContent className="p-6 flex flex-col justify-between h-full">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold text-gray-900">{t.subscriptionsCount}</h2>
            <DashboardNavButton href="/subscriptions" title={t.goToSubscriptions} />
          </div>
          <p className="text-2xl font-bold text-indigo-600">{subscriptionsCount}</p>
        </CardContent>
      </Card>
    </>
  )
} 