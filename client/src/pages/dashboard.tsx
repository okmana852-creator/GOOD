import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStore, api, type Order } from '@/lib/store';
import { useState, useEffect, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Wallet, ShoppingBag, ChartLine, ExternalLink, FileText, Loader2 } from 'lucide-react';
import { SERVICES_DATA } from '@/data/services';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface MandovdService {
  service: string;
  name: string;
  category: string;
  rate: string;
  min: string;
  max: string;
}

interface CategoryData {
  category: string;
  icon?: string;
  services: Array<{
    id: string;
    name: string;
    price: number;
    min: number;
    max: number;
  }>;
}

const AppIcon = ({ type }: { type?: string }) => {
  if (type === "tiktok") {
    return (
      <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
      </svg>
    );
  }
  if (type === "snapchat") {
    return (
      <svg className="w-5 h-5 text-[#FFFC00]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.166 3c.796 0 3.495.223 4.769 3.073.426.959.324 2.589.24 3.898l-.002.047c-.011.146-.018.278-.024.41.41.217.878.326 1.352.326.824 0 1.624-.411 2.091-.96.162-.189.41-.244.628-.144.217.1.342.328.307.558-.062.415-.375 1.034-.663 1.459-.04.06-.083.116-.124.17-.134.178-.262.347-.34.528-.049.111-.074.235-.074.368a.8.8 0 0 0 .035.235c.13.467.905.665 1.425.822l.121.036c1.012.294 1.064.713 1.064.865 0 .267-.13.522-.357.7-.388.303-1.203.403-2.138.403-.476 0-1.013-.049-1.593-.145l-.029-.005c-.522-.085-1.022-.165-1.482-.165-.353 0-.696.061-1.026.184-.568.212-1.094.568-1.879 1.024l-.232.134c-.658.38-1.495.861-2.422.861-.77 0-1.548-.365-2.31-.724l-.27-.127c-.8-.375-1.313-.705-1.904-.899a4.42 4.42 0 0 0-1.116-.206c-.458 0-.956.08-1.477.165l-.027.005c-.582.096-1.119.145-1.596.145-.933 0-1.75-.1-2.137-.403-.227-.178-.357-.434-.357-.7 0-.152.052-.571 1.063-.865l.122-.036c.52-.157 1.294-.354 1.424-.822a.8.8 0 0 0 .036-.235.89.89 0 0 0-.075-.368c-.077-.18-.205-.35-.339-.528-.04-.054-.084-.11-.124-.17-.288-.425-.6-1.044-.663-1.459a.49.49 0 0 1 .307-.558.512.512 0 0 1 .628.144c.467.549 1.267.96 2.092.96.473 0 .941-.11 1.351-.326-.006-.132-.013-.264-.024-.41l-.003-.047c-.083-1.309-.185-2.939.24-3.898C8.671 3.223 11.37 3 12.166 3z"/>
      </svg>
    );
  }
  if (type === "whatsapp") {
    return (
      <svg className="w-5 h-5 text-[#25D366]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
      </svg>
    );
  }
  if (type === "ludo") {
    return (
      <svg className="w-5 h-5 text-[#FFD700]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM7.5 18c-.83 0-1.5-.67-1.5-1.5S6.67 15 7.5 15s1.5.67 1.5 1.5S8.33 18 7.5 18zm0-9C6.67 9 6 8.33 6 7.5S6.67 6 7.5 6 9 6.67 9 7.5 8.33 9 7.5 9zm4.5 4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM16.5 18c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm0-9c-.83 0-1.5-.67-1.5-1.5S15.67 6 16.5 6s1.5.67 1.5 1.5S17.33 9 16.5 9z"/>
      </svg>
    );
  }
  if (type === "pubg") {
    return (
      <svg className="w-5 h-5 text-[#FFA500]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    );
  }
  return null;
};

export default function Dashboard() {
  const currentUser = useStore(state => state.currentUser);
  const setCurrentUser = useStore(state => state.setCurrentUser);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [categoryName, setCategoryName] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [link, setLink] = useState('');
  const [quantity, setQuantity] = useState(0); // Changed initial quantity to 0
  const [notes, setNotes] = useState('');

  const notesLineCount = notes.split('\n').filter(line => line.trim() !== '').length;

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['orders', currentUser?.id],
    queryFn: () => currentUser ? api.getUserOrders(currentUser.id) : Promise.resolve([]),
    enabled: !!currentUser,
  });

  const { data: mandovdServicesRaw, isLoading: isLoadingServices, isError: isServicesError } = useQuery<MandovdService[]>({
    queryKey: ['mandovd-services'],
    queryFn: api.getMandovdServices,
    staleTime: 1000 * 60 * 5,
  });

  const servicesData = useMemo<CategoryData[]>(() => {
    if (mandovdServicesRaw && mandovdServicesRaw.length > 0) {
      const categoryMap = new Map<string, CategoryData>();
      const PROFIT_MARGIN = 0.25; // إضافة 25% ربح على السعر الأصلي

      mandovdServicesRaw.forEach(service => {
        const category = service.category || 'خدمات أخرى';
        if (!categoryMap.has(category)) {
          let icon = undefined;
          const lowerCategory = category.toLowerCase();
          if (lowerCategory.includes('tiktok') || category.includes('تيك توك')) icon = 'tiktok';
          else if (lowerCategory.includes('snapchat') || category.includes('سناب')) icon = 'snapchat';
          else if (lowerCategory.includes('whatsapp') || category.includes('واتساب') || category.includes('واتس')) icon = 'whatsapp';
          else if (lowerCategory.includes('pubg') || category.includes('ببجي')) icon = 'pubg';
          else if (lowerCategory.includes('ludo') || category.includes('لودو')) icon = 'ludo';

          categoryMap.set(category, {
            category,
            icon,
            services: []
          });
        }

        const originalPrice = parseFloat(service.rate);
        const priceWithProfit = originalPrice * (1 + PROFIT_MARGIN);

        categoryMap.get(category)!.services.push({
          id: String(service.service),
          name: service.name,
          price: priceWithProfit,
          min: parseInt(service.min),
          max: parseInt(service.max)
        });
      });

      return Array.from(categoryMap.values());
    }
    return SERVICES_DATA as CategoryData[];
  }, [mandovdServicesRaw]);

  const currentCategory = servicesData.find(c => c.category === categoryName);
  const availableServices = currentCategory?.services || [];
  const selectedService = availableServices.find(s => s.id === serviceId);

  console.log('Selected Category:', categoryName);
  console.log('Current Category:', currentCategory);
  console.log('Available Services:', availableServices);

  const isCustomComments = selectedService?.name.includes('تعليق مخصص') || selectedService?.name.includes('مخصص');
  const effectiveQuantity = isCustomComments ? notesLineCount : quantity;
  const totalPrice = selectedService 
    ? isCustomComments 
      ? selectedService.price * effectiveQuantity 
      : (quantity / 1000) * selectedService.price 
    : 0;

  useEffect(() => {
    setServiceId('');
  }, [categoryName]);

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser || !selectedService) throw new Error('Missing data');
      return api.createOrder(currentUser.id, selectedService.name, link, effectiveQuantity, totalPrice, isCustomComments ? notes : undefined, selectedService.id);
    },
    onSuccess: async () => {
      toast({
        title: "تم استلام طلبك",
        description: `طلبك قيد المعالجة`,
        className: "bg-green-600 text-white border-none"
      });
      setLink('');
      setNotes('');
      setQuantity(0); // Reset quantity to 0 after successful order
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      if (currentUser) {
        const updatedUser = await api.getUserById(currentUser.id);
        setCurrentUser(updatedUser);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "فشل الطلب",
        description: error.message || "حدث خطأ أثناء إنشاء الطلب",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!selectedService) {
      toast({ title: "خطأ", description: "يرجى اختيار الخدمة", variant: "destructive" });
      return;
    }

    if (isCustomComments && notesLineCount === 0) {
      toast({ title: "خطأ", description: "يرجى إدخال التعليقات المخصصة (سطر واحد على الأقل)", variant: "destructive" });
      return;
    }

    if (currentUser.balance < totalPrice) {
      toast({
        title: "فشل الطلب",
        description: "رصيدك غير كافي لإتمام هذا الطلب",
        variant: "destructive"
      });
      return;
    }

    createOrderMutation.mutate();
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-card border-border card-shadow">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold" data-testid="text-total-orders">{orders.length}</div>
              <div className="text-sm text-muted-foreground">إجمالي الطلبات</div>
            </div>
            <div className="p-3 bg-primary/10 rounded-full text-primary">
              <ChartLine size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border card-shadow">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold" data-testid="text-balance">{currentUser?.balance.toFixed(2)} EGP</div>
              <div className="text-sm text-muted-foreground">الرصيد الحالي</div>
            </div>
            <div className="p-3 bg-primary/10 rounded-full text-primary">
              <Wallet size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border card-shadow">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold" data-testid="text-total-spent">
                {orders.reduce((acc, order) => acc + order.price, 0).toFixed(2)} EGP
              </div>
              <div className="text-sm text-muted-foreground">إجمالي إنفاقي</div>
            </div>
            <div className="p-3 bg-primary/10 rounded-full text-primary">
              <ShoppingBag size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* رابط قناة الواتساب */}
        <a 
          href="https://whatsapp.com/channel/0029VbB3297BVJlBD7WguS1n" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-card border border-border rounded-lg p-4 flex items-center gap-3 hover:bg-[#25D366]/10 transition-colors"
        >
          <div className="w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center flex-shrink-0">
            <AppIcon type="whatsapp" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-green-500/20 text-green-500 text-xs px-2 py-1 rounded font-bold">خصم</span>
            </div>
            <p className="text-sm font-medium">انضم لقناة الواتساب</p>
            <p className="text-xs text-muted-foreground">احصل على خصومات حصرية</p>
          </div>
          <ExternalLink size={20} className="text-muted-foreground" />
        </a>

        {/* رابط حساب التيك توك */}
        <a 
          href="https://www.tiktok.com/@almaftars?_r=1&_t=ZS-91qeFjR2NCG" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-card border border-border rounded-lg p-4 flex items-center gap-3 hover:bg-gradient-to-br hover:from-[#00f2ea]/10 hover:to-[#ff0050]/10 transition-colors"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00f2ea] to-[#ff0050] flex items-center justify-center flex-shrink-0">
            <AppIcon type="tiktok" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-green-500/20 text-green-500 text-xs px-2 py-1 rounded font-bold">خصم 10%</span>
            </div>
            <p className="text-sm font-medium">اعمل متابعة على التيك توك</p>
            <p className="text-xs text-muted-foreground">واحصل على خصم 10%</p>
          </div>
          <ExternalLink size={20} className="text-muted-foreground" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card className="card-shadow border-border">
            <CardHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-2 text-primary">
                <ShoppingBag size={20} />
                <CardTitle>طلب جديد</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>القسم</Label>
                  <Select onValueChange={setCategoryName} value={categoryName} disabled={isLoadingServices}>
                    <SelectTrigger className="h-12 bg-input border-input" data-testid="select-category">
                      {isLoadingServices ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>جاري تحميل الخدمات...</span>
                        </div>
                      ) : (
                        <SelectValue placeholder="اختر القسم" />
                      )}
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border max-h-[300px]">
                      {servicesData.map((category) => (
                        <SelectItem key={category.category} value={category.category}>
                          <div className="flex items-center gap-2">
                            <AppIcon type={category.icon} />
                            <span>{category.category}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isServicesError && (
                    <p className="text-xs text-yellow-500">تعذر جلب الخدمات من السيرفر، تم استخدام الخدمات المحلية</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>الخدمة</Label>
                  <Select 
                    onValueChange={(value) => {
                      console.log('Service selected:', value);
                      setServiceId(value);
                    }} 
                    value={serviceId} 
                    disabled={!categoryName || availableServices.length === 0}
                  >
                    <SelectTrigger className="h-12 bg-input border-input" data-testid="select-service">
                      <SelectValue placeholder={
                        !categoryName 
                          ? "اختر القسم أولاً" 
                          : availableServices.length === 0 
                          ? "لا توجد خدمات متاحة" 
                          : "اختر الخدمة"
                      } />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px] bg-background border-border">
                      {availableServices.length > 0 ? (
                        availableServices.map(s => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name} - {(s.price / 1000).toFixed(4)} EGP/وحدة
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-2 text-sm text-muted-foreground text-center">
                          لا توجد خدمات متاحة في هذا القسم
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                  {categoryName && availableServices.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      عدد الخدمات المتاحة: {availableServices.length}
                    </p>
                  )}
                  {selectedService && (
                    <p className="text-xs text-green-500">
                      ✓ تم اختيار: {selectedService.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>الرابط</Label>
                  <Input 
                    placeholder="ضع الرابط هنا" 
                    className="h-12 bg-input border-input"
                    value={link}
                    onChange={e => setLink(e.target.value)}
                    data-testid="input-link"
                  />
                </div>

                {!isCustomComments && (
                  <div className="space-y-2">
                    <Label>الكمية</Label>
                    <Input 
                      type="number" 
                      placeholder="أدخل الكمية المطلوبة" 
                      className="h-12 bg-input border-input"
                      value={quantity || ''}
                      onChange={e => setQuantity(parseInt(e.target.value) || 0)}
                      min={selectedService?.min || 10}
                      max={selectedService?.max || 100000}
                      data-testid="input-quantity"
                    />
                    {selectedService && (
                      <p className="text-xs text-muted-foreground">
                        الحد الأدنى: {selectedService.min.toLocaleString()} - الحد الأقصى: {selectedService.max.toLocaleString()}
                      </p>
                    )}
                  </div>
                )}

                {isCustomComments && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2">
                        <FileText size={16} />
                        التعليقات المخصصة
                      </Label>
                      <span className="text-sm font-bold px-3 py-1 rounded-full bg-green-500/20 text-green-500">
                        عدد التعليقات: {notesLineCount}
                      </span>
                    </div>
                    <div className="relative">
                      <div className="absolute left-0 top-0 bottom-0 w-10 bg-green-900/30 border-l border-green-600/30 flex flex-col items-center pt-3 text-xs text-green-400 font-mono rounded-r-lg overflow-hidden">
                        {notes.split('\n').map((_, index) => (
                          <div key={index} className="h-6 flex items-center justify-center w-full">
                            {index + 1}
                          </div>
                        ))}
                      </div>
                      <Textarea 
                        placeholder="اكتب كل تعليق في سطر منفصل...&#10;التعليق الأول&#10;التعليق الثاني&#10;التعليق الثالث"
                        className="min-h-[180px] bg-input border-green-600/30 pr-4 pl-12 leading-6 resize-none font-medium focus:border-green-500"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        data-testid="textarea-notes"
                      />
                    </div>
                    <div className="p-3 bg-green-500/10 border border-green-600/30 rounded-lg">
                      <p className="text-sm text-green-400 font-medium">
                        📝 كل سطر = تعليق واحد | السعر: {selectedService?.price.toFixed(2)} جنيه لكل تعليق
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-accent/50 rounded-lg space-y-1 border border-primary/20">
                  <div className="flex justify-between text-sm">
                    <span>{isCustomComments ? 'السعر لكل تعليق:' : 'السعر لكل وحدة:'}</span>
                    <span className="font-bold">{selectedService ? (isCustomComments ? selectedService.price : selectedService.price / 1000).toFixed(4) : '0.00'} EGP</span>
                  </div>
                  {isCustomComments && (
                    <div className="flex justify-between text-sm">
                      <span>عدد التعليقات:</span>
                      <span className="font-bold text-green-500">{notesLineCount}</span>
                    </div>
                  )}
                  {!isCustomComments && quantity > 0 && (
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>الكمية المطلوبة:</span>
                      <span className="font-bold">{quantity.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg border-t border-primary/20 pt-2 mt-2">
                    <span>السعر الكلي:</span>
                    <span className="font-bold text-primary" data-testid="text-total-price">
                      {totalPrice < 0.01 && totalPrice > 0 
                        ? totalPrice.toFixed(4) 
                        : totalPrice.toFixed(2)
                      } EGP
                    </span>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg font-bold" 
                  size="lg"
                  disabled={createOrderMutation.isPending}
                  data-testid="button-submit-order"
                >
                  {createOrderMutation.isPending ? 'جاري الإرسال...' : 'تأكيد الطلب'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="card-shadow border-border bg-card">
            <CardContent className="p-6 text-center space-y-4">
               <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto text-primary text-2xl font-bold">
                 {currentUser?.username?.[0]?.toUpperCase()}
               </div>
               <h3 className="text-xl font-bold">معلومات الحساب</h3>
               <div className="space-y-2 text-sm text-muted-foreground">
                 <p>المستخدم: {currentUser?.username}</p>
                 <p>البريد: {currentUser?.email}</p>
                 <p>تاريخ التسجيل: {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('ar-EG') : '-'}</p>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}