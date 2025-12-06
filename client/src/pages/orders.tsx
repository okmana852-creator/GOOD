import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useStore, api, type Order, type OrderStatus } from '@/lib/store';
import { ShoppingBag } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

export default function Orders() {
  const currentUser = useStore(state => state.currentUser);
  
  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['orders', currentUser?.id],
    queryFn: () => currentUser ? api.getUserOrders(currentUser.id) : Promise.resolve([]),
    enabled: !!currentUser,
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">انتظار</Badge>;
      case 'processing': return <Badge variant="secondary" className="bg-blue-500/20 text-blue-500 hover:bg-blue-500/30">قيد التنفيذ</Badge>;
      case 'completed': return <Badge variant="secondary" className="bg-green-500/20 text-green-500 hover:bg-green-500/30">اكتمل</Badge>;
      case 'canceled': return <Badge variant="destructive">ملغي</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Layout>
      <Card className="card-shadow border-border">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2 text-primary">
            <ShoppingBag size={20} />
            <CardTitle>سجل الطلبات</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-10 text-muted-foreground">
              جاري التحميل...
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              لا توجد طلبات حتى الآن
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-muted/50 border-border">
                    <TableHead className="text-right">رقم الطلب</TableHead>
                    <TableHead className="text-right">الخدمة</TableHead>
                    <TableHead className="text-right">الرابط</TableHead>
                    <TableHead className="text-right">الكمية</TableHead>
                    <TableHead className="text-right">السعر</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-muted/50 border-border" data-testid={`row-order-${order.id}`}>
                      <TableCell className="font-medium">#{order.id}</TableCell>
                      <TableCell>{order.service}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        <a href={order.link} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">
                          {order.link}
                        </a>
                      </TableCell>
                      <TableCell>{order.quantity}</TableCell>
                      <TableCell>{order.price.toFixed(2)} EGP</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(order.createdAt).toLocaleDateString('ar-EG')}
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
