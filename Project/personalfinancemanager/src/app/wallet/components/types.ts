import { Account } from '@/types/database.types';

export interface ExtendedAccount extends Account {
  type: {
    id: string;
    name: string;
    description: string | null;
  };
  currency: {
    id: string;
    code: string;
    symbol: string;
  };
  icon?: {
    id: string;
    name: string;
    path: string;
  };
  payment_methods: Array<{
    id: string;
    name: string;
    card_number: string;
    provider: {
      icon: {
        path: string;
        name: string;
      }
    }
  }>;
  transactions: Array<{
    id: string;
    amount: number;
    description: string;
    date: string;
    type_id: string;
    payment_method: {
      id: string;
      name: string;
    }
  }>;
}

export interface PaymentMethod {
  id: string;
  name: string;
  card_number: string;
  provider: {
    icon: {
      path: string;
      name: string;
    }
  }
} 