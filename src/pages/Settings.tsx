import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Download, Upload, Trash2, AlertTriangle, ShieldCheck, Cloud, RefreshCw, Link2, Bell } from 'lucide-react';

export default function Settings() {
  const store = useStore();
  const [inputCode, setInputCode] = useState('');
  const [syncMessage, setSyncMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Generate random 6-char uppercase sync code
  const handleGenerateCode = async () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01233456789';
    let code = 'DT-';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    store.setSyncCode(code);
    setIsLoading(true);
    // Push initial data to cloud immediately
    setTimeout(async () => {
      await store.pushToCloud();
      setIsLoading(false);
      setSyncMessage('Đã kích hoạt đồng bộ! Hãy dùng mã này để liên kết điện thoại.');
    }, 1000);
  };

  // Connect to another device using existing code
  const handleConnectCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedCode = inputCode.trim().toUpperCase();
    if (!formattedCode) return;

    setIsLoading(true);
    setSyncMessage('Đang tải dữ liệu từ đám mây...');
    
    // Set the sync code in store first
    store.setSyncCode(formattedCode);
    
    // Try to pull data
    const success = await store.pullFromCloud();
    setIsLoading(false);
    
    if (success) {
      setSyncMessage('Đồng bộ thành công! Thiết bị của bạn hiện đã được liên kết.');
      setInputCode('');
    } else {
      // Revert store sync code if failed
      store.setSyncCode('');
      setSyncMessage('Không tìm thấy dữ liệu cho mã này. Vui lòng kiểm tra lại!');
    }
  };

  // Trigger manual sync (Pull then Push)
  const handleManualSync = async () => {
    setIsLoading(true);
    setSyncMessage('Đang đồng bộ...');
    // Pull first to get latest from other device, then push current merges
    await store.pullFromCloud();
    await store.pushToCloud();
    setIsLoading(false);
    setSyncMessage('Dữ liệu đã được cập nhật mới nhất!');
    setTimeout(() => setSyncMessage(''), 3000);
  };

  // Disconnect sync
  const handleDisconnect = () => {
    if (confirm('Bạn có chắc chắn muốn ngắt kết nối đồng bộ? Thiết bị này sẽ ngừng đồng bộ tự động.')) {
      store.setSyncCode('');
      setSyncMessage('Đã tắt đồng bộ hóa đám mây.');
    }
  };

  // Request browser notification permissions manually
  const handleRequestNotification = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          alert('Đã kích hoạt thông báo thành công! Bạn sẽ nhận được popup khi có lịch trình.');
          // Show a test notification
          new Notification("DailyThuý - Thông báo hoạt động", {
            body: "Tính năng thông báo đã được kích hoạt thành công trên thiết bị này!",
            icon: "/apple-touch-icon.png"
          });
        } else {
          alert('Thông báo bị từ chối. Vui lòng bật lại trong cài đặt trình duyệt.');
        }
      });
    } else {
      alert('Trình duyệt này không hỗ trợ thông báo đẩy.');
    }
  };

  const handleExport = () => {
    const data = JSON.stringify(store, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailythuy_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (confirm('Bạn có chắc chắn muốn khôi phục dữ liệu? Dữ liệu hiện tại sẽ bị thay thế.')) {
          store.importState(data);
          alert('Khôi phục dữ liệu thành công!');
        }
      } catch (err) {
        alert('File không hợp lệ!');
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (confirm('CẢNH BÁO: Toàn bộ dữ liệu của bạn sẽ bị xóa vĩnh viễn. Bạn có chắc chắn muốn tiếp tục?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Cài đặt</h1>

      <div className="grid gap-6">
        {/* Real-time Cloud Sync Card */}
        <Card className="shadow-sm border-slate-200 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-5">
            <CardTitle className="text-lg flex items-center gap-2 font-bold">
              <Cloud className="w-5 h-5 text-blue-100 animate-pulse" />
              Đồng bộ đám mây (PC ↔ Điện thoại)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {!store.syncCode ? (
              <div className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed">
                  <p className="font-semibold text-slate-800 mb-1">Đồng bộ tự động & Không cần tài khoản!</p>
                  Dữ liệu của bạn sẽ được đồng bộ hóa tức thì và bảo mật giữa Máy tính và iPhone thông qua một mã liên kết duy nhất.
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-stretch">
                  <div className="flex-1">
                    <Button 
                      onClick={handleGenerateCode} 
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 font-bold py-5"
                    >
                      {isLoading ? 'Đang kích hoạt...' : 'Tạo mã đồng bộ mới'}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-center text-xs font-bold text-slate-400 uppercase">Hoặc</div>

                  <form onSubmit={handleConnectCode} className="flex-1 flex gap-2">
                    <input
                      type="text"
                      placeholder="Nhập mã từ máy khác (ví dụ: DT-A3B2)"
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-mono font-bold"
                    />
                    <Button type="submit" disabled={isLoading} variant="outline" className="bg-white font-bold">
                      <Link2 className="w-4 h-4 mr-1" /> Kết nối
                    </Button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-xl bg-blue-50/50 border border-blue-100 gap-4">
                  <div className="text-center sm:text-left">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Mã đồng bộ thiết bị của bạn</span>
                    <div className="text-3xl font-black text-slate-800 tracking-wider font-mono mt-1">{store.syncCode}</div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Button 
                      onClick={handleManualSync} 
                      disabled={isLoading}
                      variant="outline" 
                      className="bg-white font-bold flex items-center justify-center gap-1.5 py-2.5"
                    >
                      <RefreshCw className={`w-4 h-4 text-blue-600 ${isLoading ? 'animate-spin' : ''}`} />
                      Đồng bộ ngay
                    </Button>
                    <Button onClick={handleDisconnect} variant="ghost" className="text-rose-600 hover:bg-rose-50 font-bold">
                      Ngắt kết nối
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                  <span>Trạng thái: <strong className="text-emerald-600">Đã liên kết (Tự động đồng bộ)</strong></span>
                  {store.lastSynced && (
                    <span>Cập nhật mới nhất: <strong>{new Date(store.lastSynced).toLocaleTimeString('vi-VN')}</strong></span>
                  )}
                </div>
              </div>
            )}

            {syncMessage && (
              <div className={`p-3 rounded-lg text-xs font-bold text-center ${syncMessage.includes('Không') ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                {syncMessage}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Browser Alert Notifications Setup */}
        <Card className="shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-500" />
              Thông báo nhắc nhở
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
              <div>
                <h3 className="font-semibold text-slate-800">Thông báo đẩy & Popup âm thanh</h3>
                <p className="text-xs text-slate-500 mt-1">Hiện popup và phát chuông báo khi có lịch hẹn công việc đến giờ hẹn.</p>
              </div>
              <Button onClick={handleRequestNotification} variant="outline" className="flex items-center gap-2 bg-white font-bold">
                Bật thông báo trên thiết bị này
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security & Backup Data */}
        <Card className="shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              Dữ liệu & Bảo mật
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
              <div>
                <h3 className="font-semibold text-slate-800">Sao lưu dữ liệu thủ công</h3>
                <p className="text-xs text-slate-500 mt-1">Tải toàn bộ dữ liệu của bạn về máy dưới dạng file JSON.</p>
              </div>
              <Button onClick={handleExport} variant="outline" className="flex items-center gap-2 bg-white">
                <Download className="w-4 h-4" /> Xuất dữ liệu
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
              <div>
                <h3 className="font-semibold text-slate-800">Khôi phục dữ liệu từ file</h3>
                <p className="text-xs text-slate-500 mt-1">Nhập dữ liệu từ file sao lưu đã có.</p>
              </div>
              <div className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Button variant="outline" className="flex items-center gap-2 bg-white pointer-events-none">
                  <Upload className="w-4 h-4" /> Nhập dữ liệu
                </Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-rose-50 border border-rose-100">
              <div>
                <h3 className="font-semibold text-rose-800">Xóa toàn bộ dữ liệu</h3>
                <p className="text-xs text-rose-600/70 mt-1">Xóa sạch mọi thứ và bắt đầu lại từ đầu.</p>
              </div>
              <Button onClick={handleClearData} variant="destructive" className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Xóa sạch dữ liệu
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Thông tin ứng dụng
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            <p>Phiên bản: 1.2.0 (PWA Ready & Real-time Auto Sync)</p>
            <p className="mt-2 text-slate-500 italic">Lưu ý: Dữ liệu hiện tại được lưu trữ cục bộ và đồng bộ an toàn qua kênh đám mây. Hãy giữ mã đồng bộ để liên kết các thiết bị khác.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
