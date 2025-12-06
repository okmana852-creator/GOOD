import { ReactNode, useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';
import { Menu, X, LogOut, ShoppingCart, ShoppingBag, Wallet, MessageSquare, RefreshCw, Users, Bell } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { GlobalAnnouncementModal } from '@/components/GlobalAnnouncement';

export function Layout({ children }: { children: ReactNode }) {
  const currentUser = useStore((state) => state.currentUser);
  const logout = useStore((state) => state.logout);
  const [, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setLocation('/login');
    }
  }, [currentUser, setLocation]);

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-background text-foreground rtl font-sans relative" dir="rtl">
      {/* Background Image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'url("/attached_assets/generated_images/abstract_social_media_background_with_neon_icons.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />
      </div>

      <GlobalAnnouncementModal />

      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <div className="md:mr-64 min-h-screen flex flex-col relative z-10">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b border-border flex items-center justify-between px-4 bg-card/95 backdrop-blur-sm sticky top-0 z-40">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                <Menu className="text-foreground" size={24} />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="p-0 w-64 border-l border-border bg-card overflow-y-auto">
              <div className="p-4 border-b border-border flex items-center justify-center">
                <h1 className="text-2xl font-bold text-primary">Mandovd</h1>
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
                  <button onClick={() => { logout(); setIsOpen(false); }} className="text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors flex-shrink-0">
                    <LogOut size={18} />
                  </button>
                </div>
              </div>

              {/* قسم الخصومات والعروض */}
              <div className="px-4 py-3 border-b border-border space-y-3">
                {/* رابط قناة الواتساب */}
                <a 
                  href="https://whatsapp.com/channel/0029VbB3297BVJlBD7WguS1n" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 p-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 rounded-lg transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#25D366]">خصم</div>
                    <div className="text-[10px] text-muted-foreground truncate">انضم لقناة الواتساب</div>
                  </div>
                </a>

                {/* رابط حساب التيك توك */}
                <a 
                  href="https://www.tiktok.com/@almaftars?_r=1&_t=ZS-91qeFjR2NCG" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 p-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 rounded-lg transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00f2ea] to-[#ff0050] flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#25D366]">خصم</div>
                    <div className="text-[10px] text-muted-foreground truncate">اعمل متابعة وليك خصم 10%</div>
                  </div>
                </a>

                {/* رتبة المستخدم */}
                <div className="flex items-center gap-2 p-2">
                  <span className="text-xs text-muted-foreground">رتبتك:</span>
                  <span className="text-xs font-bold text-primary">جديد</span>
                </div>
              </div>

              <div className="py-4">
                <ul className="space-y-1 px-2">
                  {[
                    { icon: ShoppingCart, label: 'طلب جديد', path: '/' },
                    { icon: ShoppingBag, label: 'سجل الطلبات', path: '/orders' },
                    { icon: Wallet, label: 'إضافة أموال', path: '/addfunds' },
                    { icon: Wallet, label: 'سجل طلبات الشحن', path: '/fund-requests' },
                    { icon: MessageSquare, label: 'الدعم الفني', path: '/tickets' },
                    { icon: Bell, label: 'التحديثات', path: '/updates' },
                  ].map((item) => (
                    <li key={item.path}>
                      <a 
                        href={item.path} 
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                          window.location.pathname === item.path 
                            ? 'bg-primary text-primary-foreground' 
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        }`}
                      >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-primary">Mandovd</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-left">
              <div className="text-sm font-bold truncate max-w-[100px]">{currentUser?.username}</div>
              <div className="text-xs text-muted-foreground">{currentUser?.balance.toFixed(2)} EGP</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
              {currentUser?.username?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
           <div className="max-w-6xl mx-auto w-full">
             {children}
           </div>
        </main>
      </div>
    </div>
  );
}