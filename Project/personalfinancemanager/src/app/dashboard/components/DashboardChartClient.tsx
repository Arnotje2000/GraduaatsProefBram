"use client";
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { useLanguage } from '@/contexts/LanguageContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface Transaction {
  id: string;
  date: string;
  amount: number;
  type?: {
    name: string;
  };
}

interface Subscription {
  amount: number;
  start_date: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export default function DashboardChartClient({ transactions, subscriptions }: { transactions: Transaction[]; subscriptions: Subscription[] }) {
  const { language } = useLanguage();
  
  // Bepaal huidige maand
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Filter transacties van de huidige maand
  const monthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  // Som inkomsten en uitgaven
  const income = monthTransactions
    .filter(t => t.type?.name === 'Inkomen')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const expenses = monthTransactions
    .filter(t => t.type?.name === 'Uitgave')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  // Som abonnementen van deze maand
  const monthStart = new Date(currentYear, currentMonth, 1);
  const monthEnd = new Date(currentYear, currentMonth + 1, 0);
  const monthlySubscriptions = subscriptions
    .filter(sub => {
      const startDate = new Date(sub.start_date);
      return startDate <= monthEnd;
    })
    .reduce((sum, sub) => {
      if (sub.frequency === 'monthly') {
        return sum + sub.amount;
      } else if (sub.frequency === 'yearly') {
        return sum + (sub.amount / 12);
      } else if (sub.frequency === 'weekly') {
        return sum + (sub.amount * 4);
      } else if (sub.frequency === 'daily') {
        return sum + (sub.amount * 30);
      }
      return sum;
    }, 0);

  const translations = {
    nl: {
      income: "Inkomsten",
      expenses: "Uitgaven",
      subscriptions: "Abonnementen"
    },
    fr: {
      income: "Revenus",
      expenses: "Dépenses",
      subscriptions: "Abonnements"
    }
  };

  const t = translations[language];

  const data = {
    labels: [t.income, t.expenses, t.subscriptions],
    datasets: [
      {
        label: 'Bedrag',
        data: [income, expenses, monthlySubscriptions],
        backgroundColor: [
          'rgba(34, 197, 94, 0.7)', // bright green
          'rgba(239, 68, 68, 0.7)', // vivid red
          'rgba(59, 130, 246, 0.7)' // strong blue
        ],
        borderColor: [
          '#22c55e',
          '#ef4444',
          '#3b82f6'
        ],
        borderWidth: 1,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return `€${Number(value).toLocaleString(language === 'nl' ? 'nl-NL' : 'fr-FR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}`;
          }
        }
      }
    }
  };

  return <div className="h-full w-full px-4"><Bar data={data} options={options} height={250} width={750} /></div>;
} 