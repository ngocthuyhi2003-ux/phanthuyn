import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Modal } from '../components/ui/modal';
import { TaskForm } from '../components/TaskForm';
import { Plus, CheckCircle2, Circle, Clock, Calendar } from 'lucide-react';

export default function Schedule() {
  const { tasks, updateTask } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Group tasks by status
  const todoTasks = tasks.filter(t => t.status !== 'done').sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const doneTasks = tasks.filter(t => t.status === 'done').sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());

  const toggleTaskStatus = (id: string, currentStatus: string) => {
    updateTask(id, { status: currentStatus === 'done' ? 'todo' : 'done' });
  };

  const getPriorityColor = (priority: string) => {
    if (priority === 'high') return 'text-rose-500 bg-rose-50';
    if (priority === 'medium') return 'text-amber-500 bg-amber-50';
    return 'text-blue-500 bg-blue-50';
  };

  const getPriorityText = (priority: string) => {
    if (priority === 'high') return 'Cao';
    if (priority === 'medium') return 'Trung bình';
    return 'Thấp';
  };

  const getCategoryText = (cat?: string) => {
    if (cat === 'work') return 'Công việc';
    if (cat === 'study') return 'Học tập';
    if (cat === 'meeting') return 'Cuộc họp';
    return 'Cá nhân';
  };

  const getCategoryColor = (cat?: string) => {
    if (cat === 'work') return 'text-indigo-600 bg-indigo-50';
    if (cat === 'study') return 'text-emerald-600 bg-emerald-50';
    if (cat === 'meeting') return 'text-rose-600 bg-rose-50';
    return 'text-slate-600 bg-slate-50';
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Lịch trình & Kế hoạch</h1>
        <Button 
          className="w-full sm:w-auto flex items-center gap-2 py-5 sm:py-2"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Thêm kế hoạch mới
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Chưa hoàn thành */}
        <Card className="shadow-sm border-slate-200">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              Sắp diễn ra
            </h2>
            <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
              {todoTasks.length} việc
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {todoTasks.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-sm italic">
                Chưa có kế hoạch nào sắp tới.
              </div>
            ) : (
              todoTasks.map(task => (
                <div key={task.id} className="p-4 flex gap-3 hover:bg-slate-50 transition-colors bg-white">
                  <button onClick={() => toggleTaskStatus(task.id, task.status)} className="mt-0.5 text-slate-300 hover:text-blue-500 transition-colors">
                    <Circle className="w-5 h-5" />
                  </button>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-semibold text-slate-800">{task.title}</p>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${getCategoryColor(task.category)}`}>
                        {getCategoryText(task.category)}
                      </span>
                    </div>
                    {task.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.description}</p>}
                    <div className="flex items-center gap-2 mt-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Calendar className="w-3 h-3" />
                        {new Date(task.dueDate).toLocaleDateString('vi-VN')}
                      </div>
                      {task.reminderEnabled && (
                        <div className="flex items-center gap-1 text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-md">
                          <Clock className="w-3 h-3" />
                          {task.reminderTime}
                        </div>
                      )}
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ml-auto ${getPriorityColor(task.priority)}`}>
                        {getPriorityText(task.priority)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Đã hoàn thành */}
        <Card className="shadow-sm border-slate-200">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Đã xong
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {doneTasks.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-sm italic">
                Chưa có việc nào đã hoàn thành.
              </div>
            ) : (
              doneTasks.map(task => (
                <div key={task.id} className="p-4 flex gap-3 bg-slate-50/30">
                  <button onClick={() => toggleTaskStatus(task.id, task.status)} className="mt-0.5 text-emerald-500 hover:text-emerald-600 transition-colors">
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <div className="flex-1 opacity-60">
                    <p className="text-sm font-medium text-slate-800 line-through">{task.title}</p>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {new Date(task.dueDate).toLocaleDateString('vi-VN')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Thêm công việc/lịch hẹn"
      >
        <TaskForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  )
}
