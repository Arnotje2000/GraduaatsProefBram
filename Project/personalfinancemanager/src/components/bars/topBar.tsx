'use client';

import React from 'react';
import Today from '@/components/dates/today';
import { useLanguage } from '@/contexts/LanguageContext';

interface TopBarProps {
  firstName?: string; 
  currentPage: 'dashboard' | 'transactions' | 'wallet' | 'budgets' | 'subscriptions'; 
}

const getGreeting = (language: 'nl' | 'fr') => {
  const currentHour = parseInt(new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hour12: false,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
  }).format(new Date()), 10);

  if (language === 'fr') {
    if (currentHour >= 5 && currentHour < 12) {
      return 'Bonjour';
    } else if (currentHour >= 12 && currentHour < 18) {
      return 'Bon après-midi';
    } else if (currentHour >= 18 && currentHour < 22) {
      return 'Bonsoir';
    } else {
      return 'Bonne nuit';
    }
  } else {
  if (currentHour >= 5 && currentHour < 12) {
    return 'Goedemorgen';
  } else if (currentHour >= 12 && currentHour < 18) {
    return 'Goedemiddag';
  } else if (currentHour >= 18 && currentHour < 22) {
    return 'Goedeavond';
  } else {
    return 'Goedenacht';
    }
  }
};

const translations = {
  nl: {
    transactions: 'Transacties',
    transactionsSubtitle: 'Overzicht van je activiteiten',
    wallet: 'Portefeuille',
    walletSubtitle: 'Overzicht van je portefeuille',
    budgets: 'Budgetten',
    budgetsSubtitle: 'Overzicht van je budgetten',
    subscriptions: 'Abonnementen',
    subscriptionsSubtitle: 'Overzicht van je abonnementen',
    search: 'Zoeken...'
  },
  fr: {
    transactions: 'Transactions',
    transactionsSubtitle: 'Aperçu de vos activités',
    wallet: 'Portefeuille',
    walletSubtitle: 'Aperçu de votre portefeuille',
    budgets: 'Budgets',
    budgetsSubtitle: 'Aperçu de vos budgets',
    subscriptions: 'Abonnements',
    subscriptionsSubtitle: 'Aperçu de vos abonnements',
    search: 'Rechercher...'
  }
};

const TopBar: React.FC<TopBarProps> = ({ firstName, currentPage }) => {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="bg-gray-50 p-4 border-b border-gray-200 flex items-center justify-between">
      <div className="flex items-center">
        {currentPage === 'dashboard' ? (
          <>
            <h1 className="text-gray-900 text-2xl font-bold mr-10 ml-3">
              {getGreeting(language)} {firstName}
            </h1>
            <Today />
          </>
        ) : currentPage === 'transactions' ? (
          <>
            <div className="flex flex-col items-left mr-10 ml-3">
              <h1 className="text-gray-900 text-2xl font-bold">
                {t.transactions}
              </h1>
              <h3 className="text-gray-500 text-sm">
                {t.transactionsSubtitle}
              </h3>
            </div>
            <Today />
          </>
        ) : currentPage === 'wallet' ? (
          <>
            <div className="flex flex-col items-left mr-10 ml-3">
              <h1 className="text-gray-900 text-2xl font-bold">
                {t.wallet}
              </h1>
              <h3 className="text-gray-500 text-sm">
                {t.walletSubtitle}
              </h3>
            </div>
            <Today />
          </>
        ) : currentPage === 'budgets' ? (
          <>
            <div className="flex flex-col items-left mr-10 ml-3">
              <h1 className="text-gray-900 text-2xl font-bold">
                {t.budgets}
              </h1>
              <h3 className="text-gray-500 text-sm">
                {t.budgetsSubtitle}
              </h3>
            </div>
            <Today />
          </>
        ) : currentPage === 'subscriptions' ? (
          <>
            <div className="flex flex-col items-left mr-10 ml-3">
              <h1 className="text-gray-900 text-2xl font-bold">
                {t.subscriptions}
              </h1>
              <h3 className="text-gray-500 text-sm">
                {t.subscriptionsSubtitle}
              </h3>
            </div>
            <Today />
          </>
        ) : (
          <Today />
        )}
      </div>
      {/* Search Bar only on transactions page */}
      {currentPage === 'transactions' && (
        <div className="relative ml-auto"> 
          <input
            type="text"
            placeholder={t.search}
            className="border border-gray-300 rounded-md py-2 pl-4 pr-10 focus:outline-none focus:ring focus:ring-blue-300 text-black"
          />
          <svg
            viewBox="0 0 512 512"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M344.5,298c15-23.6,23.8-51.6,23.8-81.7c0-84.1-68.1-152.3-152.1-152.3C132.1,64,64,132.2,64,216.3  c0,84.1,68.1,152.3,152.1,152.3c30.5,0,58.9-9,82.7-24.4l6.9-4.8L414.3,448l33.7-34.3L339.5,305.1L344.5,298z M301.4,131.2  c22.7,22.7,35.2,52.9,35.2,85c0,32.1-12.5,62.3-35.2,85c-22.7,22.7-52.9,35.2-85,35.2c-32.1,0-62.3-12.5-85-35.2  c-22.7-22.7-35.2-52.9-35.2-85c0-32.1,12.5-62.3,35.2-85c22.7-22.7,52.9-35.2,85-35.2C248.5,96,278.7,108.5,301.4,131.2z" />
          </svg>
        </div>
      )}
    </div>
  );
};

export default TopBar;



