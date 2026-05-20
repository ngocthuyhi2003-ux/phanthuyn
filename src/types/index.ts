export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  amount: number;
  date: string; // ISO string
  categoryId: string;
  note: string;
  type: TransactionType;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: number; // 1-12
  year: number;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // ISO string
  priority: TaskPriority;
  status: TaskStatus;
  labels: string[];
  category?: 'work' | 'study' | 'personal' | 'meeting';
  reminderEnabled?: boolean;
  reminderTime?: string; // ISO string or time string
}

export type DebtType = 'owe' | 'owed';
export type DebtStatus = 'unpaid' | 'partial' | 'paid';

export interface Debt {
  id: string;
  type: DebtType;
  personName: string;
  phone?: string;
  totalAmount: number;
  paidAmount: number;
  startDate: string;
  dueDate?: string;
  note?: string;
  status: DebtStatus;
}

export interface DebtPayment {
  id: string;
  debtId: string;
  amount: number;
  date: string;
  note?: string;
}

export interface Saving {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  note?: string;
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  dayOfMonth: number; // 1-31
  note?: string;
}
