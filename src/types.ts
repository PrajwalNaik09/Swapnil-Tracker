export interface Expense {
  id: string;
  company: string;
  category: string;
  date: string;
  amount: number;
  status: 'Approved' | 'Pending';
  iconType: 'flight' | 'hotel' | 'food' | 'gift' | 'car' | 'supplies' | 'shopping' | 'entertainment' | 'utilities' | 'medical' | 'investment' | 'misc';
}

export interface Budget {
  id: string;
  name: string;
  total: number;
  spent: number;
  dateLabel: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  requestedBalance: number;
  unrequestedBalance: number;
}
