'use client';

import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';
import { subYears } from 'date-fns';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Calendar from '@/components/icons/Calendar';
import Close from '@/components/icons/Close';
import { formatDateRange } from '../utils/formatters';

interface DateRangeSelectorProps {
  onDateRangeChange: (start: Date, end: Date) => void;
}

export default function DateRangeSelector({ onDateRangeChange }: DateRangeSelectorProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [startDate, setStartDate] = useState<Date>(subYears(new Date(), 1));
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedDates, setSelectedDates] = useState<[Date | null, Date | null]>([subYears(new Date(), 1), new Date()]);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const isDefaultDateRange = (start: Date, end: Date) => {
    const oneYearAgo = subYears(new Date(), 1);
    const today = new Date();
    
    const startTime = new Date(start).setHours(0, 0, 0, 0);
    const endTime = new Date(end).setHours(0, 0, 0, 0);
    const yearAgoTime = new Date(oneYearAgo).setHours(0, 0, 0, 0);
    const todayTime = new Date(today).setHours(0, 0, 0, 0);
    
    return startTime === yearAgoTime && endTime === todayTime;
  };

  const handleResetDates = () => {
    const oneYearAgo = subYears(new Date(), 1);
    const today = new Date();
    setStartDate(oneYearAgo);
    setEndDate(today);
    setSelectedDates([oneYearAgo, today]);
    onDateRangeChange(oneYearAgo, today);
  };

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
      if (start) onDateRangeChange(start, end);
    }
  };

  return (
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
        <div className="flex items-center gap-2 border px-4 py-2 rounded-full shadow-md">
          <span className="text-gray-700 font-medium">
            {formatDateRange(format(startDate, 'dd MMM yyyy'), format(endDate, 'dd MMM yyyy'))}
          </span>
        </div>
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
  );
} 