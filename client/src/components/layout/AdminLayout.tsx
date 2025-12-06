import { ReactNode, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { useLocation, Link } from 'wouter';
import { LayoutDashboard, Users, ShoppingBag, DollarSign, LogOut } from 'lucide-react';

export function AdminLayout({ children }: { children: ReactNode }) {
  const currentUser = useStore((state) => state.currentUser);
  const logout = useStore((state) => state.logout);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!currentUser || !currentUser.isAdmin) {
      setLocation('/admin');
    }
  }, [currentUser, setLocation]);

  if (!currentUser || !currentUser.isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans" dir="rtl">
      <nav className="h-24 border-b-2 border-red-600/50 bg-gradient-to-r from-slate-900 to-slate-800 flex items-center justify-between px-10 shadow-2xl">
        <div className="flex items-center gap-8">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-600">
            🛡️ لوحة تحكم الأدمن
          </h1>
          <div className="flex items-center gap-6 mr-12">
            <Link href="/admin/dashboard" className="text-xl font-semibold hover:text-red-400 transition-colors px-4 py-2 rounded-lg hover:bg-slate-700/50">
              الرئيسية
            </Link>
          </div>
        </div>
        <button 
          onClick={() => { logout(); setLocation('/admin'); }} 
          className="flex items-center gap-3 text-red-500 hover:text-red-400 text-xl font-bold px-6 py-3 rounded-xl hover:bg-red-500/10 transition-all"
        >
          <LogOut size={24} />
          تسجيل خروج
        </button>
      </nav>
      <main className="p-10 max-w-[1800px] mx-auto">
        {children}
      </main>
    </div>
  );
}
