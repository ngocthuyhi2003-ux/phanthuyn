import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Schedule from './pages/Schedule';
import Savings from './pages/Savings';
import Reports from './pages/Reports';
import Assistant from './pages/Assistant';
import Settings from './pages/Settings';
import { useStore } from './store/useStore';
import { BellRing } from 'lucide-react';
import type { Task } from './types';

function App() {
  const store = useStore();
  const [activeReminder, setActiveReminder] = useState<Task | null>(null);

  // Play gentle sound alarm
  const playChimeSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      
      // Beautiful chime melody (E5 followed by B5)
      osc.frequency.setValueAtTime(659.25, ctx.currentTime);
      osc.frequency.setValueAtTime(987.77, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch (e) {
      console.warn('Audio feedback failed or blocked by user gesture:', e);
    }
  };

  // Request browser Notification permissions on launch
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Sync state pull on startup
  useEffect(() => {
    if (store.syncCode) {
      store.pullFromCloud();
    }
  }, []);

  // Auto-sync: Push changes to cloud when important collections mutate
  useEffect(() => {
    if (!store.syncCode) return;

    // Debounce cloud upload by 2 seconds
    const timer = setTimeout(() => {
      store.pushToCloud();
    }, 2000);

    return () => clearTimeout(timer);
  }, [
    store.transactions,
    store.tasks,
    store.debts,
    store.savings,
    store.fixedExpenses,
    store.syncCode
  ]);

  // Periodic Reminder Checker
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = now.toISOString().split('T')[0];

      store.tasks.forEach(task => {
        if (task.reminderEnabled && task.reminderTime === currentTime && task.dueDate.startsWith(today) && task.status !== 'done') {
          const notifiedKey = `notified-${task.id}-${today}`;
          if (!window.sessionStorage.getItem(notifiedKey)) {
            // Mark as notified immediately
            window.sessionStorage.setItem(notifiedKey, 'true');

            // Trigger sound
            playChimeSound();

            // Set state for elegant custom popup modal
            setActiveReminder(task);

            // Trigger Native Browser Notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification("DailyThuý - Nhắc Nhở", {
                body: `Kế hoạch: ${task.title}\nGiờ hẹn: ${task.reminderTime}`,
                icon: "/apple-touch-icon.png",
                tag: task.id
              });
            }
          }
        }
      });
    };

    // Check reminders every 20 seconds for accurate alarms
    const interval = setInterval(checkReminders, 20000);
    return () => clearInterval(interval);
  }, [store.tasks]);

  useEffect(() => {
    // Inject mock data if completely empty and not configured
    if (store.transactions.length === 0 && store.debts.length === 0 && store.tasks.length === 0) {
      const mockState = useStore.getInitialState();
      useStore.setState({
        transactions: mockState.transactions,
        tasks: mockState.tasks,
        debts: mockState.debts,
        savings: mockState.savings,
        fixedExpenses: mockState.fixedExpenses
      });
    }
  }, []);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="savings" element={<Savings />} />
            <Route path="reports" element={<Reports />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>

      {/* Modern custom modal notification */}
      {activeReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all duration-300">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-sm w-full overflow-hidden p-6 text-center transition-all transform scale-100 duration-300">
            <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <BellRing className="w-7 h-7" />
            </div>
            <h2 className="text-md font-black text-slate-800 tracking-tight">DAILYTHUÝ - NHẮC NHỞ LỊCH HẸN</h2>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full mt-2">
              <span>{activeReminder.reminderTime}</span>
              <span>•</span>
              <span>Hôm nay</span>
            </div>
            <h3 className="text-base font-bold text-slate-950 mt-4 leading-snug">
              {activeReminder.title}
            </h3>
            {activeReminder.description && (
              <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-3 rounded-lg border border-slate-100/70 italic text-left max-h-24 overflow-y-auto">
                "{activeReminder.description}"
              </p>
            )}
            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={() => setActiveReminder(null)}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold rounded-xl transition-all shadow-md shadow-amber-100 text-sm"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
