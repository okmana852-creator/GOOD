import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore, api } from '@/lib/store';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';

export default function AddFunds() {
  const currentUser = useStore(state => state.currentUser);
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const createRequestMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error('Not logged in');
      return api.createFundRequest(currentUser.id, parseFloat(amount), transactionId);
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "تم إرسال الطلب بنجاح",
        description: "جاري مراجعة طلبك في أقرب وقت",
        className: "bg-green-600 text-white border-none"
      });
      setAmount('');
      setTransactionId('');
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "فشل في إرسال الطلب",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    if (!amount || !transactionId) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول",
        variant: "destructive"
      });
      return;
    }

    // التحقق من أن رقم المحفظة 11 رقم
    if (transactionId.length !== 11 || !/^\d+$/.test(transactionId)) {
      toast({
        title: "خطأ",
        description: "رقم المحفظة يجب أن يتكون من 11 رقم",
        variant: "destructive"
      });
      return;
    }

    createRequestMutation.mutate();
  };

  if (isSubmitted) {
    return (
      <Layout>
        <div className="max-w-md mx-auto mt-10">
          <Card className="border-green-500/50 bg-green-500/10 text-center p-8">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-2xl font-bold text-green-500 mb-2">تم استلام طلبك</h2>
            <p className="text-muted-foreground mb-6">جاري مراجعة طلبك في أقرب وقت. سيتم إضافة الرصيد إلى حسابك تلقائياً بعد الموافقة.</p>
            <Button onClick={() => setIsSubmitted(false)} variant="outline" className="border-green-500 text-green-500 hover:bg-green-500 hover:text-white" data-testid="button-new-request">
              إضافة طلب آخر
            </Button>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Card className="mb-6 card-shadow border-border bg-primary/10">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 bg-primary rounded-full text-primary-foreground mt-1">
              <Phone size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">فودافون كاش</h3>
              <p className="text-muted-foreground mb-4">
                يرجى تحويل المبلغ المطلوب إلى الرقم التالي، ثم قم بملء النموذج أدناه لتأكيد التحويل.
              </p>
              <div className="bg-background p-4 rounded-lg border border-border flex items-center justify-between">
                <span className="font-mono text-xl font-bold text-primary" dir="ltr">01278240739</span>
                <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText('01278240739')} data-testid="button-copy">نسخ</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow border-border">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center gap-2 text-primary">
              <Wallet size={20} />
              <CardTitle>إضافة رصيد</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>طريقة الدفع</Label>
                <div className="h-12 w-full bg-input border border-input rounded-md px-3 flex items-center text-muted-foreground">
                  فودافون كاش
                </div>
              </div>

              <div className="space-y-2">
                <Label>المبلغ (EGP)</Label>
                <Input 
                  type="number" 
                  placeholder="100" 
                  className="h-12 bg-input border-input"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  data-testid="input-amount"
                />
              </div>

              <div className="space-y-2">
                <Label>رقم المحفظة المحول منها (11 رقم)</Label>
                <Input 
                  placeholder="01xxxxxxxxx" 
                  className="h-12 bg-input border-input"
                  value={transactionId}
                  onChange={e => setTransactionId(e.target.value)}
                  maxLength={11}
                  data-testid="input-transaction"
                />
                <p className="text-xs text-muted-foreground">يجب أن يكون رقم المحفظة مكون من 11 رقم</p>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-bold gap-2" 
                size="lg"
                disabled={createRequestMutation.isPending}
                data-testid="button-submit"
              >
                {createRequestMutation.isPending ? 'جاري الإرسال...' : 'تأكيد التحويل'} <ArrowRight size={18} />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
