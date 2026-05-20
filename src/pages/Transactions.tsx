import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Modal } from '../components/ui/modal';
import { TransactionForm } from '../components/TransactionForm';
import { FixedExpenseForm } from '../components/FixedExpenseForm';
import { DebtForm } from '../components/DebtForm';
import { Plus, Search, Filter, Trash2, CalendarClock, Receipt, Pencil, User, Calendar, CreditCard, History } from 'lucide-react';
import type { FixedExpense, Debt } from '../types';

type Tab = 'history' | 'fixed' | 'debts';

export default function Transactions() {
  const { transactions, categories, deleteTransaction, fixedExpenses, deleteFixedExpense, debts, deleteDebt } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>('history');
  
  // Transaction State
  const [searchTerm, setSearchTerm] = useState('');
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  // Fixed Expense State
  const [isFixedModalOpen, setIsFixedModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FixedExpense | null>(null);

  // Debt State
  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);

  const filteredTransactions = transactions
    .filter(t => {
      const noteMatch = (t.note || '').toLowerCase().includes(searchTerm.toLowerCase());
      const category = categories.find(c => c.id === t.categoryId);
      const categoryMatch = category ? category.name.toLowerCase().includes(searchTerm.toLowerCase()) : false;
      return noteMatch || categoryMatch;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalFixed = fixedExpenses.reduce((sum, item) => sum + item.amount, 0);

  const handleEditFixed = (expense: FixedExpense) => {
    setEditingExpense(expense);
    setIsFixedModalOpen(true);
  };

  const handleEditDebt = (debt: Debt) => {
    setEditingDebt(debt);
    setIsDebtModalOpen(true);
  };

  const handleCloseDebtModal = () => {
    setIsDebtModalOpen(false);
    setTimeout(() => setEditingDebt(null), 200);
  };

  const oweDebts = debts.filter(d => d.type === 'owe');
  const owedDebts = debts.filter(d => d.type === 'owed');

  const calculateDebtTotal = (debtList: typeof debts) => {
    return debtList.reduce((acc, curr) => acc + (curr.totalAmount - curr.paidAmount), 0);
  };

  const DebtList = ({ title, data, type }: { title: string, data: typeof debts, type: 'owe' | 'owed' }) => (
    <Card className="shadow-sm overflow-hidden flex flex-col h-full border-slate-200">
      <div className={`p-4 border-b border-slate-100 flex items-center justify-between ${type === 'owe' ? 'bg-rose-50/50' : 'bg-emerald-50/50'}`}>
        <h2 className={`font-semibold ${type === 'owe' ? 'text-rose-700' : 'text-emerald-700'}`}>{title}</h2>
        <span className="font-bold text-lg">
          {formatCurrency(calculateDebtTotal(data))}
        </span>
      </div>
      <div className="divide-y divide-slate-100 flex-1">
        {data.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm italic">
            Chưa có dữ liệu khoản nợ nào.
          </div>
        ) : (
          data.map(debt => {
            const progress = (debt.paidAmount / debt.totalAmount) * 100;
            return (
                <div key={debt.id} className="p-4 hover:bg-slate-50 transition-colors bg-white group">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{debt.personName}</p>
                        {debt.note && <p className="text-xs text-slate-500">{debt.note}</p>}
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-right">
                        <p className="font-semibold text-sm text-slate-800">{formatCurrency(debt.totalAmount)}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Còn lại: <span className={type === 'owe' ? 'text-rose-600 font-medium' : 'text-emerald-600 font-medium'}>
                            {formatCurrency(debt.totalAmount - debt.paidAmount)}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEditDebt(debt)} className="p-2 text-blue-500 sm:text-slate-400 sm:hover:text-blue-500 rounded bg-blue-50 sm:bg-transparent"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => deleteDebt(debt.id)} className="p-2 text-rose-500 sm:text-slate-400 sm:hover:text-rose-500 rounded bg-rose-50 sm:bg-transparent"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Tiến độ trả nợ</span>
                    <span className="font-medium text-slate-700">{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${type === 'owe' ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {debt.dueDate && (
                  <div className="flex items-center gap-1.5 mt-3 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    Hạn trả: {new Date(debt.dueDate).toLocaleDateString('vi-VN')}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </Card>
  );

  return (
    <div className="space-y-6 pb-20 md:pb-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl md:text-3xl font-bold tracking-tight text-slate-900">
          <span className="sm:hidden">Tài chính</span>
          <span className="hidden sm:inline">Quản lý Tài chính</span>
        </h1>
        <div className="flex gap-2">
          {activeTab === 'history' && (
            <Button size="sm" onClick={() => setIsTransactionModalOpen(true)} className="bg-slate-900 hover:bg-slate-800 text-white">
              <Plus className="w-4 h-4 mr-1" /> Thêm giao dịch
            </Button>
          )}
          {activeTab === 'fixed' && (
            <Button size="sm" onClick={() => setIsFixedModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-1" /> Thêm phí cố định
            </Button>
          )}
          {activeTab === 'debts' && (
            <Button size="sm" onClick={() => setIsDebtModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="w-4 h-4 mr-1" /> Thêm khoản nợ
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 bg-slate-100 p-1 rounded-lg w-full max-w-lg border border-slate-200">
        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all ${activeTab === 'history' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <History className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Lịch sử</span>
        </button>
        <button
          onClick={() => setActiveTab('fixed')}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all ${activeTab === 'fixed' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <CalendarClock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="truncate">Cố định</span>
        </button>
        <button
          onClick={() => setActiveTab('debts')}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all ${activeTab === 'debts' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Khoản nợ</span>
        </button>
      </div>

      <div className="flex-1">
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm giao dịch..." 
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" className="flex items-center gap-2 bg-white">
                <Filter className="w-4 h-4" /> Bộ lọc
              </Button>
            </div>

            <Card className="overflow-hidden shadow-sm border-slate-200">
              {filteredTransactions.length === 0 ? (
                <div className="p-12 text-center text-slate-500 italic">Chưa có giao dịch nào.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredTransactions.map((t) => {
                    const category = categories.find(c => c.id === t.categoryId) || categories[0];
                    const isExpense = t.type === 'expense';
                    return (
                      <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors bg-white group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center border border-slate-100" style={{ backgroundColor: `${category.color}15` }}>
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: category.color }} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{category.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{t.note} • {new Date(t.date).toLocaleDateString('vi-VN')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className={`font-bold ${isExpense ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {isExpense ? '-' : '+'}{formatCurrency(t.amount)}
                          </div>
                          <button onClick={() => deleteTransaction(t.id)} className="p-2 text-rose-500 sm:text-slate-300 sm:hover:text-rose-500 transition-all sm:opacity-0 sm:group-hover:opacity-100 bg-rose-50 sm:bg-transparent rounded-full"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          </div>
        )}

        {activeTab === 'fixed' && (
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none shadow-md p-6">
              <div className="flex items-center gap-2 mb-2">
                <CalendarClock className="w-5 h-5 text-indigo-200" />
                <h2 className="text-indigo-100 font-medium text-sm">Tổng chi phí định kỳ hàng tháng</h2>
              </div>
              <div className="text-3xl font-bold">{formatCurrency(totalFixed)}</div>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {fixedExpenses.length === 0 ? (
                <div className="col-span-full p-12 text-center text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-200">Chưa có phí cố định nào.</div>
              ) : (
                fixedExpenses.map(expense => (
                  <Card key={expense.id} className="p-4 hover:shadow-md transition-shadow group border-slate-200">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600"><Receipt className="w-5 h-5" /></div>
                        <div>
                          <h3 className="font-semibold text-slate-800 text-sm">{expense.name}</h3>
                          <p className="text-[10px] font-medium text-indigo-600 bg-indigo-50 inline-block px-2 py-0.5 rounded-full mt-1">Ngày {expense.dayOfMonth} hàng tháng</p>
                        </div>
                      </div>
                      <div className="flex gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEditFixed(expense)} className="p-2 text-blue-500 sm:text-slate-400 sm:hover:text-blue-500 rounded bg-blue-50 sm:bg-transparent"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => deleteFixedExpense(expense.id)} className="p-2 text-rose-500 sm:text-slate-400 sm:hover:text-rose-500 rounded bg-rose-50 sm:bg-transparent"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-end">
                      <p className="text-xs text-slate-500 line-clamp-2">{expense.note}</p>
                      <p className="font-bold text-lg text-rose-600">{formatCurrency(expense.amount)}</p>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'debts' && (
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <DebtList title="Tôi đang nợ" data={oweDebts} type="owe" />
            <DebtList title="Người khác nợ tôi" data={owedDebts} type="owed" />
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={isTransactionModalOpen} onClose={() => setIsTransactionModalOpen(false)} title="Thêm giao dịch mới">
        <TransactionForm onSuccess={() => setIsTransactionModalOpen(false)} />
      </Modal>

      <Modal isOpen={isFixedModalOpen} onClose={() => { setIsFixedModalOpen(false); setTimeout(() => setEditingExpense(null), 200); }} title={editingExpense ? "Sửa khoản chi cố định" : "Thêm khoản chi cố định mới"}>
        <FixedExpenseForm onSuccess={() => { setIsFixedModalOpen(false); setTimeout(() => setEditingExpense(null), 200); }} initialData={editingExpense} />
      </Modal>

      <Modal isOpen={isDebtModalOpen} onClose={handleCloseDebtModal} title={editingDebt ? "Sửa khoản nợ" : "Thêm khoản nợ mới"}>
        <DebtForm onSuccess={handleCloseDebtModal} initialData={editingDebt} />
      </Modal>
    </div>
  )
}
