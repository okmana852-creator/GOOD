import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api, type User, type Order, type FundRequest, type Ticket, type Message, type GlobalAnnouncement } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Users, ShoppingBag, Wallet, Ban, CheckCircle, XCircle, Plus, MessageSquare, AlertTriangle, Send, ShieldCheck, RefreshCw, Copy, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [addFundsAmount, setAddFundsAmount] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [adminReply, setAdminReply] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['admin-users'],
    queryFn: api.getAllUsers,
    refetchInterval: 30000,
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['admin-orders'],
    queryFn: api.getAllOrders,
    refetchInterval: 30000,
  });

  const { data: fundRequests = [] } = useQuery<FundRequest[]>({
    queryKey: ['admin-fund-requests'],
    queryFn: api.getAllFundRequests,
    refetchInterval: 30000,
  });

  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['admin-tickets'],
    queryFn: api.getAllTickets,
    refetchInterval: 30000,
  });

  const { data: ticketData } = useQuery<{ ticket: Ticket; messages: Message[] }>({
    queryKey: ['admin-ticket', selectedTicketId],
    queryFn: () => selectedTicketId ? api.getTicket(selectedTicketId) : Promise.reject(),
    enabled: !!selectedTicketId,
  });

  const { data: announcement } = useQuery<GlobalAnnouncement | null>({
    queryKey: ['announcement'],
    queryFn: api.getActiveAnnouncement,
  });

  const refreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-fund-requests'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] }),
    ]);
    toast({ title: "تم تحديث البيانات", className: "bg-green-600 text-white border-none" });
    setIsRefreshing(false);
  };

  const pendingFundRequests = fundRequests.filter(r => r.status === 'pending');
  const approvedFundRequests = fundRequests.filter(r => r.status === 'approved');
  const rejectedFundRequests = fundRequests.filter(r => r.status === 'rejected');

  const updateOrderMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast({ 
        title: "تم تحديث حالة الطلب", 
        className: "bg-green-600 text-white border-none"
      });
    },
  });

  const approveFundMutation = useMutation({
    mutationFn: (id: number) => api.approveFundRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-fund-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  const rejectFundMutation = useMutation({
    mutationFn: (id: number) => api.rejectFundRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-fund-requests'] }),
  });

  const banUserMutation = useMutation({
    mutationFn: (id: number) => api.banUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const unbanUserMutation = useMutation({
    mutationFn: (id: number) => api.unbanUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const addFundsMutation = useMutation({
    mutationFn: ({ id, amount }: { id: number; amount: number }) => api.addFundsToUser(id, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setAddFundsAmount('');
      setSelectedUser(null);
      toast({ title: "تم إضافة الرصيد بنجاح" });
    },
  });

  const replyTicketMutation = useMutation({
    mutationFn: ({ id, text }: { id: number; text: string }) => api.replyTicket(id, text, 'admin'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-ticket', selectedTicketId] });
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
      setAdminReply('');
    },
  });

  const saveAnnouncementMutation = useMutation({
    mutationFn: () => api.setAnnouncement(announcementTitle, announcementMessage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcement'] });
      toast({ title: "تم تحديث التنبيه العام" });
    },
  });

  const handleAddFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser && addFundsAmount) {
      addFundsMutation.mutate({ id: selectedUser, amount: parseFloat(addFundsAmount) });
    }
  };

  const handleReplyTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTicketId && adminReply) {
      replyTicketMutation.mutate({ id: selectedTicketId, text: adminReply });
    }
  };

  const selectedTicket = tickets.find(t => t.id === selectedTicketId);

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">لوحة التحكم</h1>
        <Button 
          onClick={refreshAll} 
          className="bg-blue-600 hover:bg-blue-700 gap-2 text-lg px-6 py-3 h-14"
          disabled={isRefreshing}
          data-testid="button-refresh"
        >
          <RefreshCw size={22} className={isRefreshing ? 'animate-spin' : ''} />
          {isRefreshing ? 'جاري التحديث...' : 'تحديث البيانات'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        <Card className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border-blue-700/50 shadow-2xl hover:shadow-blue-500/20 transition-all">
          <CardContent className="p-10 flex items-center justify-between">
            <div>
              <div className="text-6xl font-black text-white mb-3" data-testid="text-users-count">{users.length}</div>
              <div className="text-blue-300 text-xl font-semibold">إجمالي المستخدمين</div>
            </div>
            <div className="p-6 bg-blue-500/20 rounded-3xl text-blue-400">
              <Users size={56} strokeWidth={2.5} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border-purple-700/50 shadow-2xl hover:shadow-purple-500/20 transition-all">
          <CardContent className="p-10 flex items-center justify-between">
            <div>
              <div className="text-6xl font-black text-white mb-3" data-testid="text-orders-count">{orders.length}</div>
              <div className="text-purple-300 text-xl font-semibold">إجمالي الطلبات</div>
            </div>
            <div className="p-6 bg-purple-500/20 rounded-3xl text-purple-400">
              <ShoppingBag size={56} strokeWidth={2.5} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-900/40 to-green-800/20 border-green-700/50 shadow-2xl hover:shadow-green-500/20 transition-all cursor-pointer" onClick={() => document.getElementById('funds-tab')?.click()}>
          <CardContent className="p-10 flex items-center justify-between">
            <div>
              <div className="text-6xl font-black text-white mb-3" data-testid="text-pending-funds">{pendingFundRequests.length}</div>
              <div className="text-green-300 text-xl font-semibold">طلبات شحن معلقة</div>
              {pendingFundRequests.length > 0 && (
                <div className="mt-2 animate-pulse">
                  <Badge className="bg-yellow-500 text-black text-base px-3 py-1">يحتاج مراجعة</Badge>
                </div>
              )}
            </div>
            <div className="p-6 bg-green-500/20 rounded-3xl text-green-400">
              <Wallet size={56} strokeWidth={2.5} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-red-900/40 to-red-800/20 border-red-700/50 shadow-2xl hover:shadow-red-500/20 transition-all">
          <CardContent className="p-10 flex items-center justify-between">
            <div>
              <div className="text-6xl font-black text-white mb-3" data-testid="text-unread-tickets">{tickets.filter(t => t.unreadAdmin).length}</div>
              <div className="text-red-300 text-xl font-semibold">رسائل دعم جديدة</div>
            </div>
            <div className="p-6 bg-red-500/20 rounded-3xl text-red-400">
              <MessageSquare size={56} strokeWidth={2.5} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="funds" className="w-full space-y-10">
        <div className="overflow-x-auto pb-3">
          <TabsList className="bg-slate-900 border-slate-800 p-3 h-auto gap-3 flex min-w-max shadow-xl">
            <TabsTrigger value="funds" id="funds-tab" className="data-[state=active]:bg-green-600 data-[state=active]:shadow-lg text-xl px-8 py-4 h-16 font-bold relative">
              طلبات الشحن
              {pendingFundRequests.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-sm font-bold rounded-full w-8 h-8 flex items-center justify-center animate-bounce">
                  {pendingFundRequests.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-blue-600 data-[state=active]:shadow-lg text-xl px-8 py-4 h-16 font-bold">الطلبات</TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-purple-600 data-[state=active]:shadow-lg text-xl px-8 py-4 h-16 font-bold">المستخدمين</TabsTrigger>
            <TabsTrigger value="tickets" className="data-[state=active]:bg-red-600 data-[state=active]:shadow-lg text-xl px-8 py-4 h-16 font-bold">الدعم الفني</TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-yellow-600 data-[state=active]:shadow-lg text-xl px-8 py-4 h-16 font-bold">التنبيهات</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="orders">
          <Card className="bg-slate-900 border-slate-800 text-slate-200">
            <CardHeader className="border-b border-slate-700 pb-6">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-blue-500/20 rounded-2xl">
                  <ShoppingBag size={32} className="text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-bold">إدارة الطلبات</CardTitle>
                  <CardDescription className="text-slate-400 text-lg mt-1">عرض وإدارة جميع طلبات المستخدمين</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="space-y-6">
                {orders.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <ShoppingBag size={64} className="mx-auto mb-4 opacity-50" />
                    <p className="text-xl">لا توجد طلبات حالياً</p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <Card key={order.id} className={`bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-all ${
                      order.status === 'pending' ? 'border-r-4 border-r-yellow-500' :
                      order.status === 'processing' ? 'border-r-4 border-r-blue-500' :
                      'border-r-4 border-r-green-500'
                    }`} data-testid={`row-order-${order.id}`}>
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center gap-4 flex-wrap">
                              <span className="bg-slate-700 text-white font-mono text-lg px-4 py-2 rounded-lg">#{order.id}</span>
                              <span className="bg-purple-600/30 text-purple-300 font-bold text-lg px-4 py-2 rounded-lg">
                                {users.find(u => u.id === order.userId)?.username || 'مستخدم'}
                              </span>
                              <Badge variant="outline" className={`text-lg px-4 py-2 ${
                                order.status === 'completed' ? 'border-green-500 bg-green-500/20 text-green-400' :
                                order.status === 'processing' ? 'border-blue-500 bg-blue-500/20 text-blue-400' :
                                'border-yellow-500 bg-yellow-500/20 text-yellow-400'
                              }`}>
                                {order.status === 'completed' ? 'مكتمل' : order.status === 'processing' ? 'قيد التنفيذ' : 'معلق'}
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-400 text-sm font-semibold">الخدمة</span>
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    className="h-8 px-3 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20"
                                    onClick={() => {
                                      navigator.clipboard.writeText(order.service);
                                      toast({ title: "تم نسخ الخدمة", className: "bg-green-600 text-white border-none" });
                                    }}
                                    data-testid={`button-copy-service-${order.id}`}
                                  >
                                    <Copy size={16} className="ml-1" /> نسخ
                                  </Button>
                                </div>
                                <p className="text-white text-lg font-semibold break-words">{order.service}</p>
                              </div>
                              
                              <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-400 text-sm font-semibold">الرابط</span>
                                  <div className="flex gap-2">
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      className="h-8 px-3 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20"
                                      onClick={() => {
                                        navigator.clipboard.writeText(order.link);
                                        toast({ title: "تم نسخ الرابط", className: "bg-green-600 text-white border-none" });
                                      }}
                                      data-testid={`button-copy-link-${order.id}`}
                                    >
                                      <Copy size={16} className="ml-1" /> نسخ
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      className="h-8 px-3 text-green-400 hover:text-green-300 hover:bg-green-500/20"
                                      onClick={() => window.open(order.link, '_blank')}
                                      data-testid={`button-open-link-${order.id}`}
                                    >
                                      <ExternalLink size={16} className="ml-1" /> فتح
                                    </Button>
                                  </div>
                                </div>
                                <p className="text-cyan-400 text-base font-mono break-all">{order.link}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-6 text-lg flex-wrap">
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400">الكمية:</span>
                                <span className="text-white font-bold text-xl">{order.quantity}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400">السعر:</span>
                                <span className="text-green-400 font-bold text-xl">{order.price.toFixed(2)} جنيه</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400">التاريخ:</span>
                                <span className="text-slate-300 text-base">{new Date(order.createdAt).toLocaleString('ar-EG')}</span>
                              </div>
                            </div>
                            
                            {order.notes && (
                              <div className="bg-gradient-to-r from-amber-900/30 to-orange-900/20 rounded-xl p-4 border border-amber-600/30">
                                <div className="flex items-center justify-between mb-3">
                                  <span className="text-amber-400 font-bold flex items-center gap-2">
                                    📝 ملاحظات العميل ({order.notes.split('\n').filter(l => l.trim()).length} سطر)
                                  </span>
                                  <Button 
                                    size="sm" 
                                    className="bg-amber-600 hover:bg-amber-700 h-9 px-4"
                                    onClick={() => {
                                      navigator.clipboard.writeText(order.notes || '');
                                      toast({ title: "تم نسخ الملاحظات", className: "bg-green-600 text-white border-none" });
                                    }}
                                    data-testid={`button-copy-notes-${order.id}`}
                                  >
                                    <Copy size={16} className="ml-1" /> نسخ الملاحظات
                                  </Button>
                                </div>
                                <div className="bg-slate-900/50 rounded-lg p-3 max-h-[200px] overflow-y-auto">
                                  {order.notes.split('\n').map((line, index) => (
                                    <div key={index} className="flex items-start gap-3 py-1 border-b border-slate-700/50 last:border-0">
                                      <span className="bg-amber-600/30 text-amber-400 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
                                        {index + 1}
                                      </span>
                                      <span className="text-white text-base">{line || '-'}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-col gap-3 min-w-[180px]">
                            {order.status === 'pending' && (
                              <Button 
                                className="bg-blue-600 hover:bg-blue-700 h-14 text-lg font-bold shadow-lg hover:shadow-blue-500/30 transition-all" 
                                onClick={() => updateOrderMutation.mutate({ id: order.id, status: 'processing' })} 
                                data-testid={`button-start-order-${order.id}`}
                              >
                                <ShoppingBag size={20} className="ml-2" /> بدء التنفيذ
                              </Button>
                            )}
                            {order.status === 'processing' && (
                              <Button 
                                className="bg-green-600 hover:bg-green-700 h-14 text-lg font-bold shadow-lg hover:shadow-green-500/30 transition-all" 
                                onClick={() => updateOrderMutation.mutate({ id: order.id, status: 'completed' })} 
                                data-testid={`button-complete-order-${order.id}`}
                              >
                                <CheckCircle size={20} className="ml-2" /> إنهاء الطلب
                              </Button>
                            )}
                            {order.status === 'completed' && (
                              <div className="flex items-center justify-center h-14 bg-green-500/20 rounded-lg text-green-400 text-lg font-bold">
                                <CheckCircle size={24} className="ml-2" /> مكتمل
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funds">
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-yellow-900/30 to-yellow-800/10 border-yellow-600/50">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-4xl font-black text-yellow-400 mb-2">{pendingFundRequests.length}</div>
                      <div className="text-yellow-200 text-lg font-semibold">طلبات معلقة</div>
                    </div>
                    <div className="text-yellow-500 text-5xl">⏳</div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-900/30 to-green-800/10 border-green-600/50">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-4xl font-black text-green-400 mb-2">{approvedFundRequests.length}</div>
                      <div className="text-green-200 text-lg font-semibold">طلبات مقبولة</div>
                    </div>
                    <div className="text-green-500 text-5xl">✓</div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-red-900/30 to-red-800/10 border-red-600/50">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-4xl font-black text-red-400 mb-2">{rejectedFundRequests.length}</div>
                      <div className="text-red-200 text-lg font-semibold">طلبات مرفوضة</div>
                    </div>
                    <div className="text-red-500 text-5xl">✗</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {pendingFundRequests.length > 0 && (
              <Card className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-600/70 shadow-2xl">
                <CardHeader className="border-b border-yellow-600/50 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-yellow-500/20 rounded-2xl">
                      <AlertTriangle size={32} className="text-yellow-400" />
                    </div>
                    <div>
                      <CardTitle className="text-3xl font-black text-yellow-400">طلبات معلقة - تحتاج مراجعة</CardTitle>
                      <CardDescription className="text-yellow-200 text-lg mt-1">يوجد {pendingFundRequests.length} طلب جديد</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-8">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-yellow-900/20 border-yellow-700/50">
                          <TableHead className="text-right text-xl font-bold text-yellow-300">المستخدم</TableHead>
                          <TableHead className="text-right text-xl font-bold text-yellow-300">المبلغ</TableHead>
                          <TableHead className="text-right text-xl font-bold text-yellow-300">رقم المحفظة</TableHead>
                          <TableHead className="text-right text-xl font-bold text-yellow-300">التاريخ</TableHead>
                          <TableHead className="text-right text-xl font-bold text-yellow-300">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingFundRequests.map((req) => (
                          <TableRow key={req.id} className="hover:bg-yellow-900/30 border-yellow-700/30 h-20" data-testid={`row-pending-fund-${req.id}`}>
                            <TableCell className="text-xl font-bold text-white">{users.find(u => u.id === req.userId)?.username}</TableCell>
                            <TableCell className="font-black text-green-400 text-3xl">{req.amount} جنيه</TableCell>
                            <TableCell className="font-mono text-2xl text-blue-400 font-bold">{req.transactionId}</TableCell>
                            <TableCell className="text-lg text-slate-300">{new Date(req.createdAt).toLocaleString('ar-EG')}</TableCell>
                            <TableCell>
                              <div className="flex gap-4">
                                <Button 
                                  className="bg-green-600 hover:bg-green-700 h-14 px-8 text-xl font-bold shadow-lg hover:shadow-green-500/50 transition-all" 
                                  onClick={() => {
                                    approveFundMutation.mutate(req.id);
                                    toast({ 
                                      title: "تم قبول الطلب", 
                                      description: `تم إضافة ${req.amount} جنيه لحساب ${users.find(u => u.id === req.userId)?.username}`,
                                      className: "bg-green-600 text-white text-lg"
                                    });
                                  }}
                                  data-testid={`button-approve-fund-${req.id}`}
                                >
                                  <CheckCircle size={24} className="ml-2" /> قبول وإضافة الرصيد
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  className="h-14 px-8 text-xl font-bold shadow-lg hover:shadow-red-500/50 transition-all" 
                                  onClick={() => {
                                    rejectFundMutation.mutate(req.id);
                                    toast({ 
                                      title: "تم رفض الطلب",
                                      variant: "destructive",
                                      className: "text-lg"
                                    });
                                  }}
                                  data-testid={`button-reject-fund-${req.id}`}
                                >
                                  <XCircle size={24} className="ml-2" /> رفض الطلب
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-slate-900 border-slate-700 shadow-xl">
              <CardHeader className="border-b border-slate-700 pb-6">
                <CardTitle className="text-3xl font-bold">سجل جميع الطلبات</CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-slate-800/50 border-slate-700">
                        <TableHead className="text-right text-xl font-bold">المستخدم</TableHead>
                        <TableHead className="text-right text-xl font-bold">المبلغ</TableHead>
                        <TableHead className="text-right text-xl font-bold">رقم المحفظة</TableHead>
                        <TableHead className="text-right text-xl font-bold">الحالة</TableHead>
                        <TableHead className="text-right text-xl font-bold">التاريخ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fundRequests.map((req) => (
                        <TableRow key={req.id} className="hover:bg-slate-800/50 border-slate-700 h-16" data-testid={`row-fund-${req.id}`}>
                          <TableCell className="text-lg font-semibold">{users.find(u => u.id === req.userId)?.username}</TableCell>
                          <TableCell className="font-bold text-green-400 text-2xl">{req.amount} جنيه</TableCell>
                          <TableCell className="font-mono text-lg">{req.transactionId}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-lg px-4 py-2 font-bold ${
                              req.status === 'approved' ? 'border-green-500 bg-green-500/20 text-green-400' :
                              req.status === 'rejected' ? 'border-red-500 bg-red-500/20 text-red-400' :
                              'border-yellow-500 bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {req.status === 'approved' ? 'مقبول' : req.status === 'rejected' ? 'مرفوض' : 'معلق'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-base text-slate-400">{new Date(req.createdAt).toLocaleString('ar-EG')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <Card className="bg-slate-900 border-slate-800 text-slate-200">
            <CardHeader>
              <CardTitle className="text-2xl">إدارة المستخدمين</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-slate-800/50 border-slate-800">
                      <TableHead className="text-right text-lg">اسم المستخدم</TableHead>
                      <TableHead className="text-right text-lg">البريد</TableHead>
                      <TableHead className="text-right text-lg">الرصيد</TableHead>
                      <TableHead className="text-right text-lg">الحالة</TableHead>
                      <TableHead className="text-right text-lg">إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.filter(u => !u.isAdmin).map((user) => (
                      <TableRow key={user.id} className="hover:bg-slate-800/50 border-slate-800" data-testid={`row-user-${user.id}`}>
                        <TableCell className="text-lg">{user.username}</TableCell>
                        <TableCell className="text-lg">{user.email}</TableCell>
                        <TableCell className="text-lg font-bold text-green-400">{user.balance.toFixed(2)} EGP</TableCell>
                        <TableCell>
                          {user.isBanned ? (
                            <Badge variant="destructive" className="text-md">محظور</Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-green-500/20 text-green-500 text-md">نشط</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-3">
                            {user.isBanned ? (
                              <Button variant="outline" onClick={() => unbanUserMutation.mutate(user.id)} data-testid={`button-unban-${user.id}`}>
                                فك الحظر
                              </Button>
                            ) : (
                              <Button variant="destructive" onClick={() => banUserMutation.mutate(user.id)} data-testid={`button-ban-${user.id}`}>
                                <Ban size={18} />
                              </Button>
                            )}
                            
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="secondary" onClick={() => setSelectedUser(user.id)} data-testid={`button-add-funds-${user.id}`}>
                                  <Plus size={18} /> رصيد
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-slate-900 border-slate-800 text-white">
                                <DialogHeader>
                                  <DialogTitle>إضافة رصيد للمستخدم {user.username}</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleAddFunds} className="space-y-4 mt-4">
                                  <div className="space-y-2">
                                    <Label>المبلغ</Label>
                                    <Input 
                                      type="number" 
                                      value={addFundsAmount} 
                                      onChange={e => setAddFundsAmount(e.target.value)}
                                      className="bg-slate-800 border-slate-700 h-12 text-lg"
                                      data-testid="input-add-funds-amount"
                                    />
                                  </div>
                                  <Button type="submit" className="w-full h-12 text-lg" data-testid="button-confirm-add-funds">
                                    إضافة الرصيد
                                  </Button>
                                </form>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tickets">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[70vh]">
            <Card className="lg:col-span-1 flex flex-col h-full bg-slate-900 border-slate-800">
              <CardHeader className="border-b border-slate-700 p-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <MessageSquare className="text-red-400" /> تذاكر الدعم
                </CardTitle>
              </CardHeader>
              <ScrollArea className="flex-1 p-2">
                {tickets.map(ticket => (
                  <div 
                    key={ticket.id}
                    onClick={() => {
                      setSelectedTicketId(ticket.id);
                      if (ticket.unreadAdmin) {
                        api.markTicketRead(ticket.id, true);
                        queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
                      }
                    }}
                    className={`p-4 rounded-lg cursor-pointer border mb-2 transition-colors ${
                      selectedTicketId === ticket.id 
                        ? 'bg-red-600/20 border-red-600' 
                        : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'
                    }`}
                    data-testid={`admin-ticket-${ticket.id}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-sm">{ticket.subject}</h4>
                      {ticket.unreadAdmin && (
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">من: {users.find(u => u.id === ticket.userId)?.username}</p>
                    <div className="mt-2 flex justify-between items-center text-[10px] text-slate-500">
                      <span>{new Date(ticket.lastUpdated).toLocaleDateString('ar-EG')}</span>
                      <span className={`px-2 py-0.5 rounded-full ${ticket.status === 'answered' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                        {ticket.status === 'answered' ? 'تم الرد' : 'مفتوح'}
                      </span>
                    </div>
                  </div>
                ))}
              </ScrollArea>
            </Card>

            <Card className="lg:col-span-2 flex flex-col h-full bg-slate-900 border-slate-800">
              {selectedTicketId && ticketData ? (
                <>
                  <CardHeader className="border-b border-slate-700 p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-lg">{ticketData.ticket.subject}</h3>
                        <span className="text-xs text-slate-400">من: {users.find(u => u.id === ticketData.ticket.userId)?.username} | ID: #{ticketData.ticket.id}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {ticketData.messages.map((msg) => (
                        <div 
                          key={msg.id} 
                          className={`flex ${msg.sender === 'admin' ? 'justify-start' : 'justify-end'}`}
                        >
                          <div className={`max-w-[80%] rounded-2xl p-3 ${
                            msg.sender === 'admin' 
                              ? 'bg-red-600 text-white rounded-tr-none' 
                              : 'bg-slate-700 text-white rounded-tl-none'
                          }`}>
                            <div className="flex items-center gap-2 mb-1 opacity-80 text-xs">
                              {msg.sender === 'admin' ? (
                                <>
                                  <ShieldCheck size={12} />
                                  <span>أنت (Admin)</span>
                                </>
                              ) : (
                                <>
                                  <span>المستخدم</span>
                                </>
                              )}
                            </div>
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                            <span className="text-[10px] opacity-50 block mt-1 text-left" dir="ltr">
                              {new Date(msg.timestamp).toLocaleTimeString('ar-EG')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <div className="p-4 border-t border-slate-700">
                    <form onSubmit={handleReplyTicket} className="flex gap-2">
                      <Input 
                        value={adminReply}
                        onChange={e => setAdminReply(e.target.value)}
                        placeholder="اكتب ردك هنا..."
                        className="flex-1 bg-slate-800 border-slate-700"
                        data-testid="input-admin-reply"
                      />
                      <Button type="submit" size="icon" className="bg-red-600 hover:bg-red-700" data-testid="button-send-admin-reply">
                        <Send size={18} />
                      </Button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                  <MessageSquare size={48} className="mb-4 opacity-20" />
                  <p>اختر تذكرة لعرض المحادثة</p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card className="bg-slate-900 border-slate-800 text-slate-200">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <AlertTriangle className="text-yellow-500" /> إدارة التنبيهات العامة
              </CardTitle>
              <CardDescription className="text-slate-400">
                هذا التنبيه سيظهر لجميع المستخدمين في أعلى لوحة التحكم الخاصة بهم.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-lg">عنوان التنبيه</Label>
                <Input 
                  value={announcementTitle}
                  onChange={e => setAnnouncementTitle(e.target.value)}
                  placeholder="مثال: عرض خاص!"
                  className="bg-slate-800 border-slate-700 h-12 text-lg"
                  data-testid="input-announcement-title"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-lg">نص التنبيه</Label>
                <Textarea 
                  value={announcementMessage}
                  onChange={e => setAnnouncementMessage(e.target.value)}
                  placeholder="اكتب رسالتك للمستخدمين هنا..."
                  className="bg-slate-800 border-slate-700 min-h-[120px] text-lg"
                  data-testid="input-announcement-message"
                />
              </div>
              <Button onClick={() => saveAnnouncementMutation.mutate()} className="w-full h-14 text-xl bg-yellow-600 hover:bg-yellow-700" data-testid="button-save-announcement">
                حفظ التنبيه ونشره
              </Button>
              
              {announcement && (
                <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
                  <h4 className="font-bold text-yellow-400 mb-2">التنبيه الحالي:</h4>
                  <p className="text-lg font-semibold">{announcement.title}</p>
                  <p className="text-slate-300">{announcement.message}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
}
