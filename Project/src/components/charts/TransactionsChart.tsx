import { Line } from 'react-chartjs-2';
import { ChartOptions } from 'chart.js';
import { format } from 'date-fns';
import { TransactionWithJoins } from '@/types/database.types';

interface TransactionsChartProps {
  incomeTransactions: TransactionWithJoins[];
  expenseTransactions: TransactionWithJoins[];
  showIncome: boolean;
}

const TransactionsChart: React.FC<TransactionsChartProps> = ({
  incomeTransactions,
  expenseTransactions,
  showIncome,
}) => {
  // Prepare data for income and expense charts
  const incomeChartData = {
    labels: incomeTransactions.map(t => format(new Date(t.date), 'd MMM')),
    datasets: [{
      label: 'Income',
      data: incomeTransactions.map(t => t.amount),
      borderColor: '#4CAF50',
      tension: 0.4,
      fill: false,
      pointRadius: 4,
      pointBackgroundColor: '#4CAF50',
      borderWidth: 2,
    }],
  };

  const expenseChartData = {
    labels: expenseTransactions.map(t => format(new Date(t.date), 'd MMM')),
    datasets: [{
      label: 'Expenses',
      data: expenseTransactions.map(t => Math.abs(t.amount)),
      borderColor: '#F44336',
      tension: 0.4,
      fill: false,
      pointRadius: 4,
      pointBackgroundColor: '#F44336',
      borderWidth: 2,
    }],
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: '#f3f4f6',
        },
        ticks: {
          callback: (value: any) => `€${value}`,
          font: {
            size: 11,
          },
          padding: 8,
          maxTicksLimit: 5,
        },
        border: {
          display: false,
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
          padding: 4,
          maxTicksLimit: 7,
        },
        border: {
          display: false,
        }
      }
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
        mode: 'index' as const,
        intersect: false,
        padding: 10,
        backgroundColor: '#fff',
        titleColor: '#000',
        titleFont: {
          size: 12,
          weight: 'normal' as const,
        },
        bodyColor: '#000',
        bodyFont: {
          size: 12,
        },
        borderColor: '#e5e7eb',
        borderWidth: 1,
        displayColors: false,
        callbacks: {
          title: (tooltipItems: any) => {
            return tooltipItems[0].label;
          },
          label: (context: any) => {
            const prefix = context.dataset.label === 'Expenses' ? '-' : '';
            return `${prefix}€${context.raw}`;
          },
        },
        yAlign: 'bottom' as const,
        xAlign: 'center' as const,
      },
    },
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    elements: {
      line: {
        tension: 0.4,
      },
    },
  };

  return (
    <div className="h-full">
      <Line 
        data={showIncome ? incomeChartData : expenseChartData} 
        options={chartOptions} 
      />
    </div>
  );
};

export default TransactionsChart;