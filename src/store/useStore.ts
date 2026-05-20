import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Transaction, Category, Budget, Task, Debt, DebtPayment, Saving, FixedExpense } from '../types';

interface AppState {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  tasks: Task[];
  debts: Debt[];
  debtPayments: DebtPayment[];
  savings: Saving[];
  fixedExpenses: FixedExpense[];
  
  // Actions
  addTransaction: (t: Transaction) => void;
  updateTransaction: (id: string, t: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  addTask: (t: Task) => void;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  addDebt: (d: Debt) => void;
  updateDebt: (id: string, d: Partial<Debt>) => void;
  deleteDebt: (id: string) => void;
  addDebtPayment: (p: DebtPayment) => void;

  addSaving: (s: Saving) => void;
  updateSaving: (id: string, s: Partial<Saving>) => void;
  deleteSaving: (id: string) => void;

  addFixedExpense: (f: FixedExpense) => void;
  updateFixedExpense: (id: string, f: Partial<FixedExpense>) => void;
  deleteFixedExpense: (id: string) => void;
  importState: (data: any) => void;
  
  // Sync
  syncCode: string;
  isSyncing: boolean;
  lastSynced: string | null;
  setSyncCode: (code: string) => void;
  pushToCloud: () => Promise<void>;
  pullFromCloud: () => Promise<boolean>;
}

const defaultCategories: Category[] = [
  { id: 'c1', name: 'Ăn uống', type: 'expense', icon: 'Utensils', color: '#f59e0b' },
  { id: 'c2', name: 'Di chuyển', type: 'expense', icon: 'Car', color: '#3b82f6' },
  { id: 'c3', name: 'Mua sắm', type: 'expense', icon: 'ShoppingBag', color: '#ec4899' },
  { id: 'c4', name: 'Nhà cửa', type: 'expense', icon: 'Home', color: '#10b981' },
  { id: 'c5', name: 'Lương', type: 'income', icon: 'Wallet', color: '#14b8a6' },
  { id: 'c6', name: 'Kinh doanh', type: 'income', icon: 'TrendingUp', color: '#8b5cf6' },
];

const mockTransactions: Transaction[] = [
  { id: 't1', amount: 15000000, categoryId: 'c5', date: new Date().toISOString(), note: 'Lương tháng 5', type: 'income' },
  { id: 't2', amount: 50000, categoryId: 'c1', date: new Date().toISOString(), note: 'Ăn phở', type: 'expense' },
  { id: 't3', amount: 120000, categoryId: 'c2', date: new Date(Date.now() - 86400000).toISOString(), note: 'Đổ xăng', type: 'expense' },
];

const mockTasks: Task[] = [
  { id: 'tk1', title: 'Hoàn thiện báo cáo', dueDate: new Date().toISOString(), priority: 'high', status: 'todo', labels: [] },
  { id: 'tk2', title: 'Đi siêu thị', dueDate: new Date(Date.now() + 86400000).toISOString(), priority: 'medium', status: 'todo', labels: [] },
];

const mockDebts: Debt[] = [
  { id: 'd1', type: 'owe', personName: 'Ngân hàng', totalAmount: 20000000, paidAmount: 5000000, startDate: new Date(Date.now() - 86400000 * 30).toISOString(), status: 'partial' },
  { id: 'd2', type: 'owed', personName: 'Tuấn', totalAmount: 1000000, paidAmount: 0, startDate: new Date(Date.now() - 86400000 * 5).toISOString(), status: 'unpaid' },
];

const mockSavings: Saving[] = [
  { id: 's1', name: 'Quỹ dự phòng', targetAmount: 50000000, currentAmount: 15000000 },
  { id: 's2', name: 'Du lịch Đà Lạt', targetAmount: 10000000, currentAmount: 2000000 },
];

const mockFixedExpenses: FixedExpense[] = [
  { id: 'fe1', name: 'Tiền phòng trọ', amount: 3500000, dayOfMonth: 5, note: 'Bao gồm điện nước' },
  { id: 'fe2', name: 'Tiền niềng răng', amount: 2000000, dayOfMonth: 15, note: 'Trả góp hàng tháng' },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      transactions: mockTransactions,
      categories: defaultCategories,
      budgets: [],
      tasks: mockTasks,
      debts: mockDebts,
      debtPayments: [],
      savings: mockSavings,
      fixedExpenses: mockFixedExpenses,

      addTransaction: (t) => set((state) => ({ transactions: [...state.transactions, t] })),
      updateTransaction: (id, t) => set((state) => ({
        transactions: state.transactions.map((tr) => tr.id === id ? { ...tr, ...t } : tr)
      })),
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter((tr) => tr.id !== id)
      })),

      addTask: (t) => set((state) => ({ tasks: [...state.tasks, t] })),
      updateTask: (id, t) => set((state) => ({
        tasks: state.tasks.map((task) => task.id === id ? { ...task, ...t } : task)
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id)
      })),

      addDebt: (d) => set((state) => ({ debts: [...state.debts, d] })),
      updateDebt: (id, d) => set((state) => ({
        debts: state.debts.map((debt) => debt.id === id ? { ...debt, ...d } : debt)
      })),
      deleteDebt: (id) => set((state) => ({
        debts: state.debts.filter((debt) => debt.id !== id)
      })),
      addDebtPayment: (p) => set((state) => {
        const debt = state.debts.find(d => d.id === p.debtId);
        if (!debt) return state;
        
        const newPaidAmount = debt.paidAmount + p.amount;
        let newStatus = debt.status;
        if (newPaidAmount >= debt.totalAmount) newStatus = 'paid';
        else if (newPaidAmount > 0) newStatus = 'partial';

        const updatedDebts = state.debts.map(d => 
          d.id === p.debtId ? { ...d, paidAmount: newPaidAmount, status: newStatus } : d
        );

        return { 
          debtPayments: [...state.debtPayments, p],
          debts: updatedDebts
        };
      }),

      addSaving: (s) => set((state) => ({ savings: [...state.savings, s] })),
      updateSaving: (id, s) => set((state) => ({
        savings: state.savings.map((saving) => saving.id === id ? { ...saving, ...s } : saving)
      })),
      deleteSaving: (id) => set((state) => ({
        savings: state.savings.filter((saving) => saving.id !== id)
      })),

      addFixedExpense: (f) => set((state) => ({ fixedExpenses: [...state.fixedExpenses, f] })),
      updateFixedExpense: (id, f) => set((state) => ({
        fixedExpenses: state.fixedExpenses.map((fe) => fe.id === id ? { ...fe, ...f } : fe)
      })),
      deleteFixedExpense: (id) => set((state) => ({
        fixedExpenses: state.fixedExpenses.filter((fe) => fe.id !== id)
      })),
      importState: (data) => set(() => ({
        transactions: data.transactions || [],
        tasks: data.tasks || [],
        debts: data.debts || [],
        savings: data.savings || [],
        fixedExpenses: data.fixedExpenses || [],
        categories: data.categories || defaultCategories,
      })),

      // Sync State & Actions
      syncCode: '',
      isSyncing: false,
      lastSynced: null,
      setSyncCode: (code) => set({ syncCode: code }),
      pushToCloud: async () => {
        const c = get().syncCode;
        if (!c) return;
        set({ isSyncing: true });
        try {
          const state = get();
          const dataToSync = {
            transactions: state.transactions,
            tasks: state.tasks,
            debts: state.debts,
            savings: state.savings,
            fixedExpenses: state.fixedExpenses,
            debtPayments: state.debtPayments,
            budgets: state.budgets
          };
          await fetch(`https://kvdb.io/dailythuy_sync_bucket_prod_v2/${c}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataToSync)
          });
          set({ lastSynced: new Date().toISOString() });
        } catch (e) {
          console.error('Push failed', e);
        } finally {
          set({ isSyncing: false });
        }
      },
      pullFromCloud: async () => {
        const c = get().syncCode;
        if (!c) return false;
        set({ isSyncing: true });
        try {
          const res = await fetch(`https://kvdb.io/dailythuy_sync_bucket_prod_v2/${c}`);
          if (res.ok) {
            const data = await res.json();
            set({
              transactions: data.transactions || [],
              tasks: data.tasks || [],
              debts: data.debts || [],
              savings: data.savings || [],
              fixedExpenses: data.fixedExpenses || [],
              debtPayments: data.debtPayments || [],
              budgets: data.budgets || [],
              lastSynced: new Date().toISOString()
            });
            return true;
          }
        } catch (e) {
          console.error('Pull failed', e);
        } finally {
          set({ isSyncing: false });
        }
        return false;
      },
    }),
    {
      name: 'lifebalance-storage',
    }
  )
);
