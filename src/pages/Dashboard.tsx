import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { useStore } from "../store/useStore"
import { formatCurrency } from "../lib/utils"
import { ArrowDownIcon, ArrowUpIcon, Wallet, CreditCard, AlertCircle, PlusCircle, MinusCircle } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { Modal } from '../components/ui/modal'
import { TransactionForm } from '../components/TransactionForm'
import { Button } from '../components/ui/button'

export default function Dashboard() {
  const { transactions, debts, tasks } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Calculate stats based on actual data
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const owedTotal = debts.filter(d => d.type === 'owed').reduce((sum, d) => sum + (d.totalAmount - d.paidAmount), 0);
  const oweTotal = debts.filter(d => d.type === 'owe').reduce((sum, d) => sum + (d.totalAmount - d.paidAmount), 0);
  const todoTasks = tasks.filter(t => t.status !== 'done');

  // Group by date for chart (simplified mock approach using categories for now since dates can vary wildly in tests)
  const chartData = [
    { name: 'Ăn uống', thu: 0, chi: transactions.filter(t => t.categoryId === 'c1').reduce((sum, t) => sum + t.amount, 0) },
    { name: 'Di chuyển', thu: 0, chi: transactions.filter(t => t.categoryId === 'c2').reduce((sum, t) => sum + t.amount, 0) },
    { name: 'Mua sắm', thu: 0, chi: transactions.filter(t => t.categoryId === 'c3').reduce((sum, t) => sum + t.amount, 0) },
    { name: 'Lương', thu: transactions.filter(t => t.categoryId === 'c5').reduce((sum, t) => sum + t.amount, 0), chi: 0 },
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Tổng quan tháng 5</h1>
        <div className="flex items-center gap-2">
          <Button 
            className="bg-emerald-600 hover:bg-emerald-700 text-white" 
            size="sm"
            onClick={() => setIsModalOpen(true)}
          >
            <PlusCircle className="w-4 h-4 mr-1" /> Thêm Thu nhập
          </Button>
          <Button 
            className="bg-rose-600 hover:bg-rose-700 text-white" 
            size="sm"
            onClick={() => setIsModalOpen(true)}
          >
            <MinusCircle className="w-4 h-4 mr-1" /> Thêm Chi tiêu
          </Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-100">Số dư hiện tại</CardTitle>
            <Wallet className="h-4 w-4 text-blue-200" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{formatCurrency(balance)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Tổng Thu</CardTitle>
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <ArrowUpIcon className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold text-slate-800">{formatCurrency(totalIncome)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Tổng Chi</CardTitle>
            <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
              <ArrowDownIcon className="h-4 w-4 text-rose-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold text-slate-800">{formatCurrency(totalExpense)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Tôi đang nợ</CardTitle>
            <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-rose-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold text-rose-600">{formatCurrency(oweTotal)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Người khác nợ tôi</CardTitle>
            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold text-emerald-600">{formatCurrency(owedTotal)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-full lg:col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Biểu đồ thu chi theo danh mục</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} tickFormatter={(value) => `${value / 1000000}tr`} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="thu" fill="#10b981" radius={[4, 4, 0, 0]} name="Thu nhập" />
                  <Bar dataKey="chi" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Chi tiêu" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <div className="col-span-full lg:col-span-3 flex flex-col gap-6">
          <Card className="shadow-sm border-l-4 border-l-amber-500">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                <CardTitle className="text-base">Cảnh báo ngân sách</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">Ăn uống</span>
                    <span className="text-slate-500">{formatCurrency(chartData[0].chi)} / {formatCurrency(3000000)}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${chartData[0].chi > 3000000 ? 'bg-rose-500' : 'bg-amber-500'}`} 
                      style={{ width: `${Math.min((chartData[0].chi / 3000000) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">Mua sắm</span>
                    <span className="text-slate-500">{formatCurrency(chartData[2].chi)} / {formatCurrency(2000000)}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${chartData[2].chi > 2000000 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min((chartData[2].chi / 2000000) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 shadow-sm">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Công việc cần làm</CardTitle>
              <div className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded-full">
                {todoTasks.length} việc
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todoTasks.length === 0 ? (
                  <p className="text-sm text-slate-500">Tuyệt vời! Bạn không có việc nào quá hạn.</p>
                ) : (
                  todoTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 transition-colors shadow-sm">
                      <div className="mt-1 w-4 h-4 rounded-full border-2 border-slate-300" />
                      <div>
                        <p className="text-sm font-medium text-slate-800">{task.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{new Date(task.dueDate).toLocaleDateString('vi-VN')}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Thêm giao dịch mới"
      >
        <TransactionForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  )
}
