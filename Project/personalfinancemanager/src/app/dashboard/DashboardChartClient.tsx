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

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface Transaction {
  amount: number;
  date: string;
  type_id: string;
  type?: { name: string };
}

interface Subscription {
  amount: number;
  start_date: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export default function DashboardChartClient({ transactions, subscriptions }: { transactions: Transaction[]; subscriptions: Subscription[] }) {
  // Get the last 6 months
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    return date.toLocaleString('nl-NL', { month: 'long' });
  }).reverse();

  // Process transactions
  const monthlyData = months.map(month => {
    const monthDate = new Date();
    monthDate.setMonth(months.indexOf(month));
    
    const monthTransactions = transactions.filter(t => {
      const transDate = new Date(t.date);
      return transDate.getMonth() === monthDate.getMonth() && 
             transDate.getFullYear() === monthDate.getFullYear();
    });

    const income = monthTransactions
      .filter(t => t.type?.name === 'Inkomen')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const expenses = monthTransactions
      .filter(t => t.type?.name === 'Uitgave')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    return { income, expenses };
  });

  // Process subscriptions
  const monthlySubscriptions = months.map(month => {
    const monthDate = new Date();
    monthDate.setMonth(months.indexOf(month));
    
    return subscriptions
      .filter(sub => {
        const startDate = new Date(sub.start_date);
        return startDate <= monthDate;
      })
      .reduce((sum, sub) => {
        if (sub.frequency === 'monthly') {
          return sum + sub.amount;
        } else if (sub.frequency === 'yearly') {
          return sum + (sub.amount / 12);
        } else if (sub.frequency === 'weekly') {
          return sum + (sub.amount * 4); // Approximate monthly
        } else if (sub.frequency === 'daily') {
          return sum + (sub.amount * 30); // Approximate monthly
        }
        return sum;
      }, 0);
  });

  const data = {
    labels: months,
    datasets: [
      {
        label: 'Inkomsten',
        data: monthlyData.map(d => d.income),
        backgroundColor: 'rgba(34, 197, 94, 0.5)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 1,
      },
      {
        label: 'Uitgaven',
        data: monthlyData.map(d => d.expenses),
        backgroundColor: 'rgba(239, 68, 68, 0.5)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 1,
      },
      {
        label: 'Abonnementen',
        data: monthlySubscriptions,
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return `€${Number(value).toLocaleString('nl-NL', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}`;
          }
        }
      }
    }
  };

  return <Bar data={data} options={options} height={250} />;
} 