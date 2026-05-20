import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { FileText, TrendingUp, TrendingDown, Activity } from 'lucide-react';

export default function Reports() {
  const { transactions, categories } = useStore();

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  // Calculate expense by category for pie chart
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => {
      const category = categories.find(c => c.id === curr.categoryId);
      const name = category ? category.name : 'Khác';
      if (!acc[name]) {
        acc[name] = { name, value: 0, color: category?.color || '#ccc' };
      }
      acc[name].value += curr.amount;
      return acc;
    }, {} as Record<string, { name: string, value: number, color: string }>);

  const pieData = Object.values(expenseByCategory).sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Báo cáo Tài chính</h1>
        <div className="flex items-center gap-2 text-sm text-slate-500 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-100">
          <FileText className="w-4 h-4" />
          <span>Tháng {new Date().getMonth() + 1}/{new Date().getFullYear()}</span>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        <Card className="bg-emerald-50 border-emerald-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-800 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Tổng thu
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">{formatCurrency(totalIncome)}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-rose-50 border-rose-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rose-800 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" /> Tổng chi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-700">{formatCurrency(totalExpense)}</div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Số dư
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">{formatCurrency(balance)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Cơ cấu Chi tiêu</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-slate-500 text-sm">
                Chưa có dữ liệu chi tiêu để vẽ biểu đồ.
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: any) => formatCurrency(Number(value))}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Chi tiết Danh mục</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pieData.length === 0 ? (
                <div className="text-center text-slate-500 text-sm mt-8">Không có dữ liệu.</div>
              ) : (
                pieData.map((item, index) => {
                  const percentage = ((item.value / totalExpense) * 100).toFixed(1);
                  return (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-700 flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </span>
                        <div className="text-right">
                          <span className="text-slate-800 font-semibold">{formatCurrency(item.value)}</span>
                          <span className="text-slate-500 ml-2">({percentage}%)</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5">
                        <div className="h-1.5 rounded-full" style={{ width: `${percentage}%`, backgroundColor: item.color }} />
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
