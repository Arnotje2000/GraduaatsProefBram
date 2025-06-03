import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { format, subMonths } from 'date-fns';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Transaction {
  amount: number;
  date: string;
}

interface Subscription {
  amount: number;
  start_date: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

interface MonthlyIncomeExpenseBarChartProps {
  transactions: Transaction[];
  subscriptions: Subscription[];
}

const MonthlyIncomeExpenseBarChart: React.FC<MonthlyIncomeExpenseBarChartProps> = ({ transactions, subscriptions }) => {
  // Get last 5 months labels
  const now = new Date();
  const months = Array.from({ length: 5 }, (_, i) => subMonths(now, 4 - i));
  const monthLabels = months.map((date) => format(date, 'MMM yyyy'));

  // Calculate totals per month
  const incomePerMonth = Array(5).fill(0);
  const expensePerMonth = Array(5).fill(0);
  const subscriptionExpensePerMonth = Array(5).fill(0);

  transactions.forEach((t) => {
    const tDate = new Date(t.date);
    for (let i = 0; i < months.length; i++) {
      if (
        tDate.getFullYear() === months[i].getFullYear() &&
        tDate.getMonth() === months[i].getMonth()
      ) {
        if (t.amount > 0) incomePerMonth[i] += t.amount;
        if (t.amount < 0) expensePerMonth[i] += Math.abs(t.amount);
      }
    }
  });

  // Add subscription costs per month (only negative/expense subscriptions)
  subscriptions.forEach((s) => {
    if (s.amount < 0) {
      const sDate = new Date(s.start_date);
      for (let i = 0; i < months.length; i++) {
        if (
          sDate.getFullYear() === months[i].getFullYear() &&
          sDate.getMonth() === months[i].getMonth()
        ) {
          subscriptionExpensePerMonth[i] += Math.abs(s.amount);
        }
      }
    }
  });

  const data = {
    labels: monthLabels,
    datasets: [
      {
        label: 'Inkomsten',
        data: incomePerMonth,
        backgroundColor: 'rgba(34,197,94,0.7)', // green
      },
      {
        label: 'Uitgaven',
        data: expensePerMonth,
        backgroundColor: 'rgba(239,68,68,0.7)', // red
      },
      {
        label: 'Abonnementen',
        data: subscriptionExpensePerMonth,
        backgroundColor: 'rgba(59,130,246,0.7)', // blue
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${context.dataset.label}: €${context.parsed.y.toLocaleString('nl-NL', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (tickValue: string | number) {
            return `€${Number(tickValue).toLocaleString('nl-NL')}`;
          },
        },
      },
    },
  };

  return (
    <div className="relative w-full" style={{ height: 180 }}>
      <Bar data={data} options={{ ...options, maintainAspectRatio: false }} />
    </div>
  );
};

export default MonthlyIncomeExpenseBarChart; 