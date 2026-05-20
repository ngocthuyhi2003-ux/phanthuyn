import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Button } from './ui/button';
import type { FixedExpense } from '../types';

interface FixedExpenseFormProps {
  onSuccess: () => void;
  initialData?: FixedExpense | null;
}

export function FixedExpenseForm({ onSuccess, initialData }: FixedExpenseFormProps) {
  const { addFixedExpense, updateFixedExpense } = useStore();
  const [name, setName] = useState(initialData?.name || '');
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [dayOfMonth, setDayOfMonth] = useState(initialData?.dayOfMonth.toString() || '');
  const [note, setNote] = useState(initialData?.note || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount || !dayOfMonth) return;

    const data = {
      name,
      amount: Number(amount),
      dayOfMonth: Number(dayOfMonth),
      note
    };

    if (initialData) {
      updateFixedExpense(initialData.id, data);
    } else {
      addFixedExpense({
        id: Math.random().toString(36).substr(2, 9),
        ...data
      });
    }
    
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Tên khoản chi</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ví dụ: Tiền phòng trọ, Niềng răng..."
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Số tiền (VNĐ)</label>
        <input
          type="number"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ví dụ: 3500000"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Ngày thanh toán mỗi tháng (1-31)</label>
        <input
          type="number"
          required
          min="1"
          max="31"
          value={dayOfMonth}
          onChange={(e) => setDayOfMonth(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ví dụ: 5"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700">Ghi chú</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
          placeholder="Mô tả thêm..."
        />
      </div>

      <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
        {initialData ? 'Lưu thay đổi' : 'Tạo hóa đơn định kỳ'}
      </Button>
    </form>
  );
}
