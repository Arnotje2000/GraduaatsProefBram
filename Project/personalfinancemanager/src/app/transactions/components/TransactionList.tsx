"use client";

import { useState, useEffect } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { nl } from 'date-fns/locale';
import { Transaction } from '@/types/database.types';
import { formatCurrency } from '../utils/formatters';
import Pagination from '@/components/pagination/pagination';
import DateRangeSelector from './DateRangeSelector';
import TransactionTable from './TransactionTable';

interface TransactionListProps {
  transactions: Transaction[];
}

export default function TransactionList({ transactions = [] }: TransactionListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionsPerPage, setTransactionsPerPage] = useState(10);
  const [filteredTransactions, setFilteredTransactions] = useState(transactions);

  const isValidDate = (dateInput: Date | string | undefined): boolean => {
    if (!dateInput) return false;
    if (dateInput instanceof Date) return isValid(dateInput);
    try {
      const date = parseISO(dateInput);
      return isValid(date);
    } catch {
      return false;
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

  const handleDateRangeChange = (start: Date, end: Date) => {
    const filtered = transactions.filter((transaction) => {
      if (!isValidDate(transaction.date)) return false;
      
      const transactionDate = parseISO(transaction.date);
      const startTime = new Date(start).setHours(0, 0, 0, 0);
      const endTime = new Date(end).setHours(23, 59, 59, 999);
      
      return transactionDate >= new Date(startTime) && transactionDate <= new Date(endTime);
    });
    setFilteredTransactions(filtered);
    setCurrentPage(1);
  };

  const indexOfLastTransaction = currentPage * transactionsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;
  const currentTransactions = filteredTransactions.slice(indexOfFirstTransaction, indexOfLastTransaction);
  const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);

  return (
    <div className="py-6 px-6">
      <div className="flex justify-between my-4">
        <DateRangeSelector onDateRangeChange={handleDateRangeChange} />
        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
      <TransactionTable transactions={currentTransactions} />
    </div>
  );
} 