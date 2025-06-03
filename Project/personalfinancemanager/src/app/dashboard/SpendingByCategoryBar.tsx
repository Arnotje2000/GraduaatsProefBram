'use client';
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
import { useMemo } from 'react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Transaction {
  amount: number;
  date: string;
  type?: { name: string };
  category?: { name: string };
}

const COLORS = [
  '#003f5c',
  '#374c80',
  '#7a5195',
  '#bc5090',
  '#ef5675',
  '#ff764a',
  '#ffa600',
];

export default function SpendingByCategoryBar({ transactions }: { transactions: Transaction[] }) {
  // Filter alleen uitgaven van deze maand
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthName = now.toLocaleString('nl-NL', { month: 'long' });
  const expenses = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type?.name === 'Uitgave' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  // Groepeer per categorie, filter alles met 'inkom' (case-insensitive) uit
  const dataByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(t => {
      const cat = t.category?.name || 'Onbekend';
      if (!/inkom/i.test(cat)) {
        map[cat] = (map[cat] || 0) + Math.abs(t.amount);
      }
    });
    return map;
  }, [expenses]);

  const categories = Object.keys(dataByCategory);
  const datasets = categories.map((cat, i) => ({
    label: cat,
    data: [dataByCategory[cat]],
    backgroundColor: COLORS[i % COLORS.length],
    borderWidth: 1,
    barPercentage: 1.0,
    categoryPercentage: 1.0,
    barThickness: 48,
  }));

  const data = {
    labels: ['Uitgaven deze maand'],
    datasets,
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom', align: 'center' },
      title: { display: false },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: €${Number(context.parsed.x).toLocaleString('nl-NL', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}`;
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        stacked: true,
        grid: { display: false },
        ticks: {
          callback: function(value) {
            return `€${Number(value).toLocaleString('nl-NL', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}`;
          }
        }
      },
      y: {
        stacked: true,
        grid: { display: false },
      }
    }
  };

  return (
    <div className="h-56 w-full flex-1 relative">
      <Bar data={data} options={options} width={'100%'} height={'80%'} />
    </div>
  );
} 