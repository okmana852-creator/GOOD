
import { Link, useLocation } from 'wouter';
import { 
  ShoppingCart, 
  ShoppingBag, 
  Wallet, 
  MessageSquare, 
  RefreshCw, 
  Users, 
  Bell, 
  LogOut
} from 'lucide-react';
import { useStore } from '@/lib/store';

export function Sidebar() {
  const [location] = useLocation();
  const logout = useStore(state => state.logout);
  const currentUser = useStore(state => state.currentUser);

  const isActive = (path: string) => location === path;

  const menuItems = [
    { icon: ShoppingCart, label: 'طلب جديد', path: '/' },
    { icon: ShoppingBag, label: 'سجل الطلبات', path: '/orders' },
    { icon: Wallet, label: 'إضافة أموال', path: '/addfunds' },
    { icon: Wallet, label: 'سجل طلبات الشحن', path: '/fund-requests' },
    { icon: MessageSquare, label: 'الدعم الفني', path: '/tickets' },
    { icon: Bell, label: 'التحديثات', path: '/updates', hasNotification: true },
  ];

  return (
    <nav className="fixed right-0 top-0 bottom-0 w-64 bg-card/95 backdrop-blur-sm border-l border-border z-50 flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-center">
        <h1 className="text-2xl font-bold text-primary">المفترس</h1>
      </div>

      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
             {currentUser?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-bold truncate">{currentUser?.username}</span>
            <span className="text-xs text-muted-foreground">{currentUser?.balance.toFixed(2)} EGP</span>
          </div>
          <button onClick={() => logout()} className="text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors flex-shrink-0">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link href={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive(item.path) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}`}>
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                  {item.hasNotification && (
                    <span className="mr-auto w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                  )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
