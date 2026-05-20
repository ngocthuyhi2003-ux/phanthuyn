import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Button } from './ui/button';
import type { DebtType, Debt } from '../types';

interface DebtFormProps {
  onSuccess: () => void;
  initialData?: Debt | null;
}

export function DebtForm({ onSuccess, initialData }: DebtFormProps) {
  const { addDebt, updateDebt } = useStore();
  const [type, setType] = useState<DebtType>(initialData?.type || 'owe');
  const [personName, setPersonName] = useState(initialData?.personName || '');
  const [totalAmount, setTotalAmount] = useState(initialData?.totalAmount.toString() || '');
  const [startDate, setStartDate] = useState(initialData?.startDate ? new Date(initialData.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '');
  const [note, setNote] = useState(initialData?.note || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName || !totalAmount || !startDate) return;

    const debtData = {
      type,
      personName,
      totalAmount: Number(totalAmount),
      startDate: new Date(startDate).toISOString(),
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      note,
    };

    if (initialData) {
      updateDebt(initialData.id, debtData);
    } else {
      addDebt({
        id: Math.random().toString(36).substr(2, 9),
        paidAmount: 0,
        status: 'unpaid',
        ...debtData
      });
    }
    
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex bg-slate-100 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => setType('owe')}
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${type === 'owe' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-500'}`}
        >
          Tôi đi vay (Nợ)
        </button>
        <button
          type="button"
          onClick={() => setType('owed')}
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${type === 'owed' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}
        >
          Tôi cho mượn
        </button>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Tên người liên quan</label>
        <input
          type="text"
          required
          value={personName}
          onChange={(e) => setPersonName(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ví dụ: Nguyễn Văn A"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Tổng số tiền (VNĐ)</label>
        <input
          type="number"
          required
          value={totalAmount}
          onChange={(e) => setTotalAmount(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ví dụ: 5000000"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Ngày vay/mượn</label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Ngày hẹn trả</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Ghi chú</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
          placeholder="Lý do vay mượn..."
        />
      </div>

      <Button type="submit" className="w-full">
        {initialData ? 'Lưu thay đổi' : 'Lưu khoản nợ'}
      </Button>
    </form>
  );
}
