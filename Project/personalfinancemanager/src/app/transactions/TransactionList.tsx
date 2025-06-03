"use client";

import { useState, useRef, useEffect } from 'react';
import { TransactionWithJoins } from '@/types/database.types';
import ArrowBack from '@/components/icons/Arrow_back_ios';
import ArrowForward from '@/components/icons/Arrow_forward_ios';
import Calendar from '@/components/icons/Calendar';
import Close from '@/components/icons/Close';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';
import { subYears } from 'date-fns';
import Pagination from '@/components/pagination/pagination';

const formatCurrency = (amount: number, currency: string = 'EUR') => {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('nl-NL', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false 
  });
};

const formatCardNumber = (cardNumber: string) => {
  if (cardNumber.length <= 4) {
    return cardNumber; // Return the card number as is if it's 4 digits or less
  }
  const lastFourDigits = cardNumber.slice(-4); // Get the last 4 digits
  return `**${lastFourDigits}`; // Mask the rest with asterisks
};

interface DateRangeProps {
  startDate: string;
  endDate: string;
}

const DateRangeDisplay: React.FC<DateRangeProps> = ({ startDate, endDate }) => {
  return (
    <div className="flex items-center gap-2 border px-4 py-2 rounded-full shadow-md">
      <span className="text-gray-700 font-medium">
        {format(new Date(startDate), 'dd MMM yyyy', { locale: nl })} - {format(new Date(endDate), 'dd MMM yyyy', { locale: nl })}
      </span>
    </div>
  );
};

const colors = {
  darkGreen: 'var(--color-1)',
  darkerGreen: 'var(--color-2)',
  evenDarkerGreen: 'var(--color-3)',
  darkTeal: 'var(--color-4)',
  lightTeal: 'var(--color-5)',
  lightestGreen: 'var(--color-6)',
};

interface TransactionListProps {
  transactions: TransactionWithJoins[];
}

export default function TransactionList({ transactions = [] }: TransactionListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionsPerPage, setTransactionsPerPage] = useState(10);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  
  // Set default date range to one year ago until today
  const [startDate, setStartDate] = useState<Date>(subYears(new Date(), 1));
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedDates, setSelectedDates] = useState<[Date | null, Date | null]>([subYears(new Date(), 1), new Date()]);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Add this helper function at the top of the component
  const isDefaultDateRange = (start: Date, end: Date) => {
    const oneYearAgo = subYears(new Date(), 1);
    const today = new Date();
    
    // Reset hours to compare just the dates
    const startTime = new Date(start).setHours(0, 0, 0, 0);
    const endTime = new Date(end).setHours(0, 0, 0, 0);
    const yearAgoTime = new Date(oneYearAgo).setHours(0, 0, 0, 0);
    const todayTime = new Date(today).setHours(0, 0, 0, 0);
    
    return startTime === yearAgoTime && endTime === todayTime;
  };

  // Update the reset handler
  const handleResetDates = () => {
    const oneYearAgo = subYears(new Date(), 1);
    const today = new Date();
    setStartDate(oneYearAgo);
    setEndDate(today);
    setSelectedDates([oneYearAgo, today]);
  };

  // Filter transactions based on selected date range
  const filteredTransactions = transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);
    // Set time to midnight for accurate date comparison
    const start = new Date(startDate.setHours(0, 0, 0, 0));
    const end = new Date(endDate.setHours(23, 59, 59, 999));
    
    return transactionDate >= start && transactionDate <= end;
  });

  // Reset to first page when date range changes
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setIsDatePickerOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDateChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setSelectedDates(dates);
    if (start) setStartDate(start);
    if (end) {
      setEndDate(end);
      setIsDatePickerOpen(false);
    }
  };

  // Function to set transactions per page based on screen size
  const updateTransactionsPerPage = () => {
    const height = window.innerHeight;
    if (height < 640) { // Small screens
      setTransactionsPerPage(5);
    } else if (height < 900) { // Medium screens
      setTransactionsPerPage(10);
    } else if (height < 1024) { // Medium screens
      setTransactionsPerPage(13);
    } else { // Large screens
      setTransactionsPerPage(19);
    }
  };

  // Set initial transactions per page based on screen size
  useEffect(() => {
    updateTransactionsPerPage();
    window.addEventListener('resize', updateTransactionsPerPage);
    return () => {
      window.removeEventListener('resize', updateTransactionsPerPage);
    };
  }, []);

  const indexOfLastTransaction = currentPage * transactionsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;
  const currentTransactions = filteredTransactions.slice(indexOfFirstTransaction, indexOfLastTransaction);

  // Calculate total pages based on filtered transactions
  const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);

  const getAmountColor = (typeId: string) => {
    return typeId === '562090fd-6827-4d09-acad-7246dddd1261' // Income type ID
      ? 'text-green-600'
      : 'text-red-600';
  };

  return (
    <div className="py-6 px-6">
      <div className="flex justify-between my-4">
        <div className="flex justify-start">
          <div className="flex items-center border rounded-full bg-white shadow-md text-black relative mr-2" ref={datePickerRef}>
            <button 
              onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
              className="hover:bg-gray-100 rounded-full p-2 transition-colors"
            >
              <Calendar />
            </button>
            {isDatePickerOpen && (
              <div className="absolute top-12 left-0 z-50 bg-white rounded-lg shadow-xl border border-gray-200">
                <DatePicker
                  selected={startDate}
                  onChange={handleDateChange}
                  startDate={selectedDates[0]}
                  endDate={selectedDates[1]}
                  selectsRange
                  inline
                  locale={nl}
                  dateFormat="dd MMM yyyy"
                  calendarClassName="!border-0"
                />
              </div>
            )}
          </div>         
          <div className="flex items-center text-black">
            <DateRangeDisplay 
              startDate={format(startDate, 'dd MMM yyyy')} 
              endDate={endDate ? format(endDate, 'dd MMM yyyy') : format(startDate, 'dd MMM yyyy')} 
            />
          </div>
          {!isDefaultDateRange(startDate, endDate) && (
            <div className="flex items-center ml-2">
              <button
                onClick={handleResetDates}
                className="hover:bg-red-600 rounded-full p-2 transition-colors text-red-600 bg-white shadow-md"
              >
                <Close />
              </button>
            </div>
          )}
        </div>
        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
      <div className="">
        <table className="min-w-full">
          <thead>
            <tr className="rounded-full overflow-hidden text-white" style={{backgroundColor: colors.darkGreen}}>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider first:rounded-l-full">
                Datum
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Bedrag
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Naam
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">
                Methode
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Account
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider last:rounded-r-full">
                Categorie
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {currentTransactions.map((transaction) => {
              return (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(transaction.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={getAmountColor(transaction.type_id)}>
                      {transaction.amount.toFixed(2)} €
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.paymentMethod?.name
                      ? `${transaction.paymentMethod.name} ${formatCardNumber(transaction.paymentMethod.card_number || '')} ${transaction.paymentMethod.provider?.name || ''}`.trim()
                      : ''}
                  </td>   
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.account?.name || ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.category?.name}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {transactions.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Geen transacties gevonden
          </div>
        )}

        
      </div>
    </div>
  );
} 