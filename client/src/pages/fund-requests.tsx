
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useStore, api, type FundRequest } from '@/lib/store';
import { Wallet } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

export default function FundRequests() {
  const currentUser = useStore(state => state.currentUser);
  const refreshCurrentUser = useStore(state => state.refreshCurrentUser);
  
  const { data: myRequests = [], isLoading } = useQuery<FundRequest[]>({
    queryKey: ['fund-requests', currentUser?.id],
    queryFn: () => currentUser ? api.getUserFundRequests(currentUser.id) : Promise.resolve([]),
    enabled: !!currentUser,
    refetchInterval: 5000, // تحديث كل 5 ثواني
  });

  // تحديث رصيد المستخدم تلقائياً كل 5 ثواني
  useEffect(() => {
    const interval = setInterval(() => {
      refreshCurrentUser();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [refreshCurrentUser]);

  const getStatusBadge = (status: 'pending' | 'approved' | 'rejected') => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 text-base px-4 py-1">انتظار</Badge>;
      case 'approved':
        return <Badge variant="secondary" className="bg-green-500/20 text-green-500 hover:bg-green-500/30 text-base px-4 py-1">تمت الموافقة ✓</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-base px-4 py-1">مرفوض ✗</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Layout>
      <Card className="card-shadow border-border">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2 text-primary">
            <Wallet size={24} />
            <CardTitle className="text-2xl">سجل طلبات الشحن</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-10 text-muted-foreground">
              جاري التحميل...
            </div>
          ) : myRequests.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Wallet size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-lg">لا توجد طلبات شحن حتى الآن</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-muted/50 border-border">
                    <TableHead className="text-right text-lg">رقم الطلب</TableHead>
                    <TableHead className="text-right text-lg">المبلغ</TableHead>
                    <TableHead className="text-right text-lg">رقم المحفظة</TableHead>
                    <TableHead className="text-right text-lg">طريقة الدفع</TableHead>
                    <TableHead className="text-right text-lg">الحالة</TableHead>
                    <TableHead className="text-right text-lg">التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myRequests.map((request) => (
                    <TableRow key={request.id} className="hover:bg-muted/50 border-border h-16" data-testid={`row-request-${request.id}`}>
                      <TableCell className="font-bold text-lg">#{request.id}</TableCell>
                      <TableCell className="font-black text-green-400 text-2xl">{request.amount} جنيه</TableCell>
                      <TableCell className="font-mono text-lg">{request.transactionId}</TableCell>
                      <TableCell className="text-lg">فودافون كاش</TableCell>
                      <TableCell>{getStatusBadge(request.status as 'pending' | 'approved' | 'rejected')}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(request.createdAt).toLocaleDateString('ar-EG', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
