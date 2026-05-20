import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Bot, Send, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Assistant() {
  const { transactions, debts, tasks } = useStore();
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: 'Chào bạn! Tôi là trợ lý ảo DailyThuý. Tôi đã phân tích dữ liệu tháng này của bạn. Dưới đây là một số thông tin quan trọng:' }
  ]);
  const [input, setInput] = useState('');

  const generateInsights = () => {
    let insights = [];
    
    // Analyze spending
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    
    if (expense > income && income > 0) {
      insights.push(`⚠️ Cảnh báo: Bạn đang chi tiêu vượt mức thu nhập (${formatCurrency(expense)} > ${formatCurrency(income)}). Hãy chú ý kiểm soát ngân sách nhé!`);
    } else if (expense > 0) {
      insights.push(`💡 Bạn đã chi tiêu ${formatCurrency(expense)} trong tháng này. Tỷ lệ tiết kiệm của bạn rất tốt!`);
    }

    // Analyze debts
    const unpaidDebts = debts.filter(d => d.type === 'owe' && d.status !== 'paid');
    if (unpaidDebts.length > 0) {
      insights.push(`💳 Nhắc nhở: Bạn đang có ${unpaidDebts.length} khoản nợ chưa thanh toán. Đừng quên thanh toán đúng hạn để giữ uy tín.`);
    }

    // Analyze tasks
    const todoTasks = tasks.filter(t => t.status !== 'done');
    if (todoTasks.length > 0) {
      insights.push(`📋 Công việc: Bạn còn ${todoTasks.length} việc chưa hoàn thành. Hãy tranh thủ làm xong sớm nhé!`);
    }

    if (insights.length === 0) {
      insights.push("Tài chính và lịch trình của bạn đang rất tuyệt vời. Không có vấn đề nào cần lưu ý!");
    }

    return insights;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: input }]);
    setInput('');

    // Mock AI Response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: 'Tính năng AI Chat chi tiết đang được phát triển. Tạm thời tôi chỉ có thể tự động phân tích dữ liệu của bạn ở bên trái màn hình. Bạn muốn biết thêm điều gì không?' 
      }]);
    }, 1000);
  };

  const insights = generateInsights();

  return (
    <div className="space-y-6 pb-20 md:pb-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">AI Assistant</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6 flex-1 min-h-[500px]">
        {/* Insights Panel */}
        <div className="md:col-span-1 space-y-4">
          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-md overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-200" />
              <h2 className="font-semibold text-white">Phân tích tự động</h2>
            </div>
            <div className="p-4 space-y-4">
              {insights.map((insight, index) => (
                <div key={index} className="flex gap-3 items-start bg-white/10 p-3 rounded-lg text-sm text-indigo-50">
                  {insight.includes('⚠️') ? <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" /> : <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />}
                  <p>{insight.replace(/⚠️|💡|💳|📋/g, '')}</p>
                </div>
              ))}
              <Button className="w-full bg-white text-indigo-600 hover:bg-slate-100 mt-2">
                Phân tích chuyên sâu
              </Button>
            </div>
          </Card>
        </div>

        {/* Chat Interface */}
        <Card className="md:col-span-2 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Trợ lý DailyThuý</h2>
              <p className="text-xs text-emerald-600 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block" />
                Đang trực tuyến
              </p>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-sm' 
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-white border-t border-slate-100">
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi trợ lý về chi tiêu của bạn..."
                className="flex-1 px-4 py-2 bg-slate-100 border-transparent focus:bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-colors"
              />
              <Button type="submit" size="icon" className="rounded-full bg-indigo-600 hover:bg-indigo-700 shrink-0">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  )
}
