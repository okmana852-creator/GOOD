import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStore, api } from '@/lib/store';
import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import generatedImage from '@assets/generated_images/abstract_social_media_background_with_neon_icons.png';
import { useMutation } from '@tanstack/react-query'; // Assuming you are using react-query for mutations

export default function AuthPage() {
  const { currentUser, setCurrentUser } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const [adminPassword, setAdminPassword] = useState('');

  const isadminRoute = window.location.pathname.startsWith('/admin');

  useEffect(() => {
    if (currentUser && !isadminRoute) {
      setLocation('/');
    }
  }, [currentUser, isadminRoute, setLocation]);

  // Using useMutation for login
  const loginMutation = useMutation({
    mutationFn: async () => {
      // setLoading(true); // Moved loading state to button click or form submit
      return api.login(username, password);
    },
    onSuccess: async (user) => {
      setCurrentUser(user);
      // تحديث البيانات من السيرفر مباشرة بعد تسجيل الدخول
      try {
        const updatedUser = await api.getUserById(user.id);
        setCurrentUser(updatedUser);
      } catch (error) {
        console.error('Failed to refresh user after login:', error);
      }
      setLocation('/');
      toast({ title: "تم تسجيل الدخول بنجاح", className: "bg-green-600 text-white border-none" });
    },
    onError: (error: any) => {
      toast({ title: "فشل تسجيل الدخول", description: error.message || "بيانات غير صحيحة", variant: "destructive" });
    },
    onSettled: () => {
      setLoading(false); // Ensure loading is set to false after mutation settles
    }
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); // Set loading before starting the mutation
    loginMutation.mutate(); // Trigger the mutation
  };

  // Using useMutation for registration
  const registerMutation = useMutation({
    mutationFn: async () => {
      // setLoading(true); // Moved loading state to button click or form submit
      return api.register(username, phone, password);
    },
    onSuccess: async (user) => {
      setCurrentUser(user);
      // تحديث البيانات من السيرفر مباشرة بعد التسجيل
      try {
        const updatedUser = await api.getUserById(user.id);
        setCurrentUser(updatedUser);
      } catch (error) {
        console.error('Failed to refresh user after registration:', error);
      }
      setLocation('/');
      toast({ title: "تم إنشاء الحساب بنجاح", description: "جاري توجيهك...", className: "bg-green-600 text-white border-none" });
    },
    onError: (error: any) => {
      toast({ title: "فشل إنشاء الحساب", description: error.message || "حدث خطأ", variant: "destructive" });
    },
    onSettled: () => {
      setLoading(false); // Ensure loading is set to false after mutation settles
    }
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !phone || !password) {
      toast({ title: "خطأ", description: "جميع الحقول مطلوبة", variant: "destructive" });
      return;
    }

    // التحقق من أن رقم الهاتف يتكون من 11 رقم
    if (phone.length !== 11 || !/^\d+$/.test(phone)) {
      toast({ title: "خطأ", description: "رقم الهاتف يجب أن يتكون من 11 رقم", variant: "destructive" });
      return;
    }

    setLoading(true); // Set loading before starting the mutation
    registerMutation.mutate(); // Trigger the mutation
  };

  // Using useMutation for admin login
  const adminLoginMutation = useMutation({
    mutationFn: async () => {
      // setLoading(true); // Moved loading state to button click or form submit
      return api.adminLogin(adminPassword);
    },
    onSuccess: (user) => {
      setCurrentUser(user);
      toast({ title: "أهلاً بك أيها المدير" });
      setTimeout(() => setLocation('/admin/dashboard'), 500);
    },
    onError: () => {
      toast({ title: "كلمة المرور غير صحيحة", variant: "destructive" });
    },
    onSettled: () => {
      setLoading(false); // Ensure loading is set to false after mutation settles
    }
  });

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); // Set loading before starting the mutation
    adminLoginMutation.mutate(); // Trigger the mutation
  };

  if (isadminRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50 p-4 relative overflow-hidden" dir="rtl">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b')] bg-cover bg-center opacity-10 blur-sm"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 to-slate-950"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10 px-4"
        >
          <Card className="w-full bg-slate-900/50 border-slate-800 backdrop-blur-xl shadow-2xl">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <CardTitle className="text-2xl font-bold text-white">دخول المشرفين</CardTitle>
              <CardDescription className="text-slate-400">لوحة التحكم الخاصة بالإدارة</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">كلمة المرور</Label>
                  <Input
                    type="password"
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    className="bg-slate-950/50 border-slate-700 text-white placeholder:text-slate-600 focus:border-red-500/50 transition-all h-11"
                    placeholder="••••••"
                    data-testid="input-admin-password"
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold h-11 shadow-lg shadow-red-900/20 border-0" disabled={loading || adminLoginMutation.isLoading} data-testid="button-admin-login">
                  {loading || adminLoginMutation.isLoading ? 'جاري الدخول...' : 'تسجيل الدخول'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 rtl relative overflow-hidden" dir="rtl">
      <div className="absolute inset-0 z-0">
        <img
          src={generatedImage}
          alt="Background"
          className="w-full h-full object-cover opacity-60 sm:opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/30"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10 px-4"
      >
        <Card className="w-full border-white/10 bg-slate-900/70 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

          <CardHeader className="text-center pb-6 pt-8 px-4 sm:px-6">
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-20 h-20 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.3)] backdrop-blur-md"
            >
               <div className="flex items-center justify-center text-sm font-bold text-white px-2">
                 المفترس
               </div>
            </motion.div>
            <CardTitle className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">المفترس</CardTitle>
            <CardDescription className="text-slate-300 text-base sm:text-lg mt-2">وجهتك الأولى لخدمات السوشيال ميديا</CardDescription>
          </CardHeader>

          <CardContent className="px-4 sm:px-8 pb-8">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/5 border border-white/5 p-1 h-12 rounded-xl">
                <TabsTrigger
                  value="login"
                  className="data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all font-bold text-sm sm:text-base"
                  data-testid="tab-login"
                >
                  تسجيل دخول
                </TabsTrigger>
                <TabsTrigger
                  value="register"
                  className="data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all font-bold text-sm sm:text-base"
                  data-testid="tab-register"
                >
                  إنشاء حساب
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-0">
                <motion.form
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label className="text-slate-300 text-base">اسم المستخدم</Label>
                    <Input
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-primary/50 focus:bg-white/10 transition-all rounded-xl"
                      placeholder="ادخل اسم المستخدم"
                      data-testid="input-login-username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300 text-base">كلمة المرور</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-primary/50 focus:bg-white/10 transition-all rounded-xl"
                      placeholder="••••••••"
                      data-testid="input-login-password"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-900/30 rounded-xl border-0 mt-2 transition-transform hover:scale-[1.02] active:scale-[0.98]" disabled={loading || loginMutation.isLoading} data-testid="button-login">
                    {loading || loginMutation.isLoading ? 'جاري الدخول...' : 'دخول'}
                  </Button>
                </motion.form>
              </TabsContent>

              <TabsContent value="register" className="mt-0">
                <motion.form
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  onSubmit={handleRegister}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label className="text-slate-300 text-base">اسم المستخدم</Label>
                    <Input
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-primary/50 focus:bg-white/10 transition-all rounded-xl"
                      placeholder="اختر اسم مستخدم"
                      data-testid="input-register-username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300 text-base">رقم الهاتف</Label>
                    <Input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-primary/50 focus:bg-white/10 transition-all rounded-xl"
                      placeholder="01xxxxxxxxx"
                      maxLength={11}
                      data-testid="input-register-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300 text-base">كلمة المرور</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-primary/50 focus:bg-white/10 transition-all rounded-xl"
                      placeholder="••••••••"
                      data-testid="input-register-password"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-lg shadow-purple-900/30 rounded-xl border-0 mt-2 transition-transform hover:scale-[1.02] active:scale-[0.98]" disabled={loading || registerMutation.isLoading} data-testid="button-register">
                    {loading || registerMutation.isLoading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب'}
                  </Button>
                </motion.form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="mt-8 flex justify-center gap-4 sm:gap-6 opacity-60">
           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-white">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
           </div>
           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-white">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
           </div>
           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-white">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
           </div>
           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-white">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
           </div>
        </div>
      </motion.div>
    </div>
  );
}