import { Budget, Expense, UserProfile } from './types';

export const CURRENT_USER: UserProfile = {
  firstName: 'Prajwal',
  lastName: 'Naik',
  requestedBalance: 467.86,
  unrequestedBalance: 82.34
};

export const BUDGETS: Budget[] = [
  {
    id: '1',
    name: 'February Expenses',
    total: 300,
    spent: 87.50,
    dateLabel: '01/02/19'
  },
  {
    id: '2',
    name: 'Berlin Congress',
    total: 850,
    spent: 297.50,
    dateLabel: '01/02/19'
  },
  {
    id: '3',
    name: 'Inditex Meeting',
    total: 400,
    spent: 187.50,
    dateLabel: '01/02/19'
  },
  {
    id: '4',
    name: 'Office Supplies',
    total: 200,
    spent: 150.00,
    dateLabel: '05/02/19'
  }
];

export const EXPENSES: Expense[] = [
  {
    id: '1',
    company: 'Ryanair',
    category: 'Berlin Congress',
    date: '01/02/19',
    amount: 126.30,
    status: 'Approved',
    iconType: 'flight'
  },
  {
    id: '2',
    company: 'NH hotels',
    category: 'Berlin Congress',
    date: '01/02/19',
    amount: 210.00,
    status: 'Approved',
    iconType: 'hotel'
  },
  {
    id: '3',
    company: 'Equinox Rest.',
    category: 'Berlin Congress',
    date: '03/02/19',
    amount: 32.54,
    status: 'Approved',
    iconType: 'food'
  },
  {
    id: '4',
    company: "Grandma's kitchen",
    category: 'Berlin Congress',
    date: '03/02/19',
    amount: 14.20,
    status: 'Approved',
    iconType: 'food'
  },
  {
    id: '5',
    company: 'Presents store',
    category: 'Berlin Congress',
    date: '03/02/19',
    amount: 22.40,
    status: 'Approved',
    iconType: 'gift'
  },
  {
    id: '6',
    company: 'Car stars',
    category: 'Berlin Congress',
    date: '03/02/19',
    amount: 5.10,
    status: 'Pending',
    iconType: 'car'
  },
  {
    id: '7',
    company: 'Paper supplies',
    category: 'February Expenses',
    date: '04/02/19',
    amount: 6.12,
    status: 'Pending',
    iconType: 'supplies'
  }
];

export const CATEGORIES = [
  'Utilities',
  'Food',
  'Groceries',
  'Travel',
  'Shopping',
  'Medical',
  'Investment',
  'Miscellaneous'
];