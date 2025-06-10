import { format } from 'date-fns';
import { nl } from 'date-fns/locale';

export const formatCurrency = (amount: number, currency: string = 'EUR') => {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false 
  });
};

export const formatCardNumber = (cardNumber: string) => {
  if (cardNumber.length <= 4) {
    return cardNumber;
  }
  const lastFourDigits = cardNumber.slice(-4);
  return `**${lastFourDigits}`;
};

export const formatDateRange = (startDate: string, endDate: string) => {
  return `${format(new Date(startDate), 'dd MMM yyyy', { locale: nl })} - ${format(new Date(endDate), 'dd MMM yyyy', { locale: nl })}`;
}; 