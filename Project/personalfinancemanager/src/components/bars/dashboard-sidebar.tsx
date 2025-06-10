'use client';

import React from 'react';
import { logout } from '@/app/dashboard/action';
import Wallet from '../icons/Wallet';
import BudgetIcon from '../icons/BudgetIcon';
import Subs from '../icons/Subs';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import UserIcon from '../icons/UserIcon';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

interface SidebarProps {
  avatarUrl?: string;
  fullName?: string;
  activePage: 'dashboard' | 'wallet' | 'transactions' | 'budgets' | 'subscriptions' | 'profile';
}

const Sidebar: React.FC<SidebarProps> = ({ avatarUrl, fullName, activePage }) => {
  const router = useRouter();
  const { language } = useLanguage();

  const translations = {
    nl: {
      dashboard: "Dashboard",
      wallet: "Portemonnee",
      transactions: "Transacties",
      budgets: "Budgetten",
      subscriptions: "Abonnementen",
      profile: "Profiel",
      viewProfile: "Profiel bekijken",
      logout: "Afmelden"
    },
    fr: {
      dashboard: "Tableau de bord",
      wallet: "Portefeuille",
      transactions: "Transactions",
      budgets: "Budgets",
      subscriptions: "Abonnements",
      profile: "Profil",
      viewProfile: "Voir le profil",
      logout: "Déconnexion"
    }
  };

  const t = translations[language];

  return (
    <aside id="separator-sidebar" className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform -translate-x-full sm:translate-x-0" aria-label="Sidebar">
      <div className="h-full px-6 py-4 overflow-y-auto bg-[var(--color-1)] flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mt-4 mb-7 text-center">FINEase</h2>
          <ul className="space-y-2 font-medium">
            <li>
              <Link 
                href="/dashboard" 
                className={`flex items-center p-3 rounded-md dark:text-white group ${activePage === 'dashboard' ? 'bg-[var(--color-3)]' : 'bg-[var(--color-1)]'} hover:bg-[var(--color-3)]`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e8eaed"><path d="M144-528v-288h288v288H144Zm0 384v-288h288v288H144Zm384-384v-288h288v288H528Zm0 384v-288h288v288H528Z"/></svg>
                <span className="ms-3">{t.dashboard}</span>
              </Link>
            </li>
            <li>
              <Link 
                href="/transactions" 
                className={`flex items-center p-3 rounded-md dark:text-white group ${activePage === 'transactions' ? 'bg-[var(--color-3)]' : 'bg-[var(--color-1)]'} hover:bg-[var(--color-3)]`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e8eaed"><path d="M231-80q-32 0-53.5-24T160-160h163l40-160h80l60-240H210l11-90q4-30 27-50t53-20h79q8-75 51.5-117.5T550-880q64 0 106.5 47.5T698-720h102q36 0 60 27t19 63l-60 480q-4 30-26.5 50T740-80H231ZM40-240l20-80h220l-20 80H40Zm80-160 20-80h260l-20 80H120Zm340-320h159q1-33-22.5-56.5T540-800q-35 0-55.5 21.5T460-720Z"/></svg>
                <span className="ms-3">{t.transactions}</span>
              </Link>
            </li>
            <li>
              <Link 
                href="/wallet" 
                className={`flex items-center p-3 rounded-md dark:text-white group ${activePage === 'wallet' ? 'bg-[var(--color-3)]' : 'bg-[var(--color-1)]'} hover:bg-[var(--color-3)]`}
              >
                <Wallet />
                <span className="ms-3">{t.wallet}</span>
              </Link>
            </li> 
            <li>
              <Link 
                href="/budgets" 
                className={`flex items-center p-3 rounded-md dark:text-white group ${activePage === 'budgets' ? 'bg-[var(--color-3)]' : 'bg-[var(--color-1)]'} hover:bg-[var(--color-3)]`}
              >
                <BudgetIcon />
                <span className="ms-3">{t.budgets}</span>
              </Link>
            </li>
            <li>
              <Link 
                href="/subscriptions" 
                className={`flex items-center p-3 rounded-md dark:text-white group ${activePage === 'subscriptions' ? 'bg-[var(--color-3)]' : 'bg-[var(--color-1)]'} hover:bg-[var(--color-3)]`}
              >
                <Subs />
                <span className="ms-3">{t.subscriptions}</span>
              </Link>
            </li>           
          </ul>
        </div>
        <div className="mt-5 flex flex-col mb-10">
          <div className="flex flex-col">
            <div className="flex items-center bg-[var(--color-3)] py-3 px-4 rounded w-full">
              <svg className="shrink-0 w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 16">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 8h11m0 0L8 4m4 4-4 4m4-11h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>
              </svg>
              <button className="text-white pl-3" onClick={logout}>{t.logout}</button>
            </div>
          </div>
          <ul className="pt-4 mt-10 space-y-2 font-medium border-t border-gray-200 dark:border-gray-700">
            <li className="flex items-center mt-5">
              {avatarUrl ? (
                <div className="relative w-10 h-10 mr-4">
                  <Image
                    src={avatarUrl}
                    alt="User Avatar"
                    fill
                    className="rounded-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.parentElement?.querySelector('.fallback-icon')?.classList.remove('hidden');
                    }}
                  />
                  <div className="fallback-icon hidden absolute inset-0">
                    <UserIcon />
                  </div>
                </div>
              ) : (
                <div className="w-10 h-10 mr-4">
                  <UserIcon />
                </div>
              )}
              <div className="">
                <p className="font-semibold">{fullName}</p>
                <button className="text-gray-400 hover:text-white" onClick={() => router.push('/profile')}>{t.viewProfile}</button>
              </div>
            </li>  
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

