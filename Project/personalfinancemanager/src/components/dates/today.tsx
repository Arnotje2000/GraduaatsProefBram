'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const Today: React.FC = () => {
  const { language } = useLanguage();
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    const today = new Date().toLocaleDateString(language === 'nl' ? 'nl-NL' : 'fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    setFormattedDate(today);
  }, [language]);
  
  return (
    <div className="flex items-center text-gray-500">
      <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" className="inline-block mx-1" width="20" height="20">
        <path fill="currentColor" d="M16.88,15.53,7,5.66A1,1,0,0,0,5.59,7.07l9.06,9.06-8.8,8.8a1,1,0,0,0,0,1.41h0a1,1,0,0,0,1.42,0l9.61-9.61A.85.85,0,0,0,16.88,15.53Z"/>
        <path fill="currentColor" d="M26.46,15.53,16.58,5.66a1,1,0,0,0-1.41,1.41l9.06,9.06-8.8,8.8a1,1,0,0,0,0,1.41h0a1,1,0,0,0,1.41,0l9.62-9.61A.85.85,0,0,0,26.46,15.53Z"/>
      </svg>
      <span>{formattedDate}</span>
    </div>
  );
};

export default Today;