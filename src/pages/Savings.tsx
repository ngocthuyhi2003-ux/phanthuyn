import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Modal } from '../components/ui/modal';
import { SavingForm } from '../components/SavingForm';
import { Plus, PiggyBank, Trash2, TrendingUp } from 'lucide-react';

export default function Savings() {
  const { savings, deleteSaving, updateSaving } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddFund = (id: string, currentAmount: number) => {
    const amountStr = prompt('Nhập số tiền muốn nạp thêm vào quỹ này:');
    if (!amountStr) return;
    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0) {
      alert('Số tiền không hợp lệ!');
      return;
    }
    updateSaving(id, { currentAmount: currentAmount + amount });
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Quản lý Tiết kiệm</h1>
        <Button 
          className="w-full sm:w-auto flex items-center gap-2"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Thêm mục tiết kiệm
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 flex-1 items-start">
        {savings.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
            <PiggyBank className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Bạn chưa có mục tiêu tiết kiệm nào. Hãy bắt đầu xây dựng quỹ dự phòng hoặc quỹ mua sắm ngay hôm nay!</p>
          </div>
        ) : (
          savings.map(saving => {
            const progress = Math.min((saving.currentAmount / saving.targetAmount) * 100, 100);
            return (
              <Card key={saving.id} className="shadow-sm overflow-hidden group">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                      <PiggyBank className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-blue-800">{saving.name}</h2>
                      {saving.note && <p className="text-xs text-slate-500">{saving.note}</p>}
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteSaving(saving.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 sm:opacity-100"
                    title="Xóa mục này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="p-5 bg-white space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-sm text-slate-500 mb-0.5">Đã tích lũy</p>
                      <p className="font-bold text-xl text-slate-800">{formatCurrency(saving.currentAmount)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500 mb-0.5">Mục tiêu</p>
                      <p className="font-semibold text-slate-800">{formatCurrency(saving.targetAmount)}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-500">Tiến độ hoàn thành</span>
                      <span className="font-medium text-blue-700">{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                      <div 
                        className="h-2.5 rounded-full bg-blue-500 transition-all duration-500 ease-in-out" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full flex items-center gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                    onClick={() => handleAddFund(saving.id, saving.currentAmount)}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Nạp thêm tiền
                  </Button>
                </div>
              </Card>
            )
          })
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Thêm mục tiêu tiết kiệm"
      >
        <SavingForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  )
}
