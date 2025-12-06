import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore, api, type Ticket, type Message } from '@/lib/store';
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, User, ShieldCheck } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

export default function Tickets() {
  const currentUser = useStore(state => state.currentUser);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [newSubject, setNewSubject] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: userTickets = [] } = useQuery<Ticket[]>({
    queryKey: ['tickets', currentUser?.id],
    queryFn: () => currentUser ? api.getUserTickets(currentUser.id) : Promise.resolve([]),
    enabled: !!currentUser,
  });

  const { data: ticketData } = useQuery<{ ticket: Ticket; messages: Message[] }>({
    queryKey: ['ticket', selectedTicketId],
    queryFn: () => selectedTicketId ? api.getTicket(selectedTicketId) : Promise.reject(),
    enabled: !!selectedTicketId,
  });

  const createTicketMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error('Not logged in');
      return api.createTicket(currentUser.id, newSubject, newMessage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setNewSubject('');
      setNewMessage('');
      toast({ title: "تم إنشاء التذكرة", className: "bg-green-600 text-white border-none" });
    }
  });

  const replyMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTicketId) throw new Error('No ticket selected');
      return api.replyTicket(selectedTicketId, replyText, 'user');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket', selectedTicketId] });
      setReplyText('');
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticketData?.messages]);

  useEffect(() => {
    if (selectedTicketId && ticketData?.ticket?.unreadUser) {
      api.markTicketRead(selectedTicketId, false);
    }
  }, [selectedTicketId, ticketData]);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) return;
    createTicketMutation.mutate();
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    replyMutation.mutate();
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
        <Card className="lg:col-span-1 flex flex-col h-full card-shadow border-border">
          <CardHeader className="border-b border-border p-4">
             <CardTitle className="flex items-center gap-2">
               <MessageSquare className="text-primary" /> الدعم الفني
             </CardTitle>
          </CardHeader>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
             {userTickets.map(ticket => (
               <div 
                 key={ticket.id}
                 onClick={() => setSelectedTicketId(ticket.id)}
                 className={`p-4 rounded-lg cursor-pointer border transition-colors ${
                   selectedTicketId === ticket.id 
                     ? 'bg-primary/10 border-primary' 
                     : 'bg-card border-border hover:bg-accent'
                 }`}
                 data-testid={`ticket-${ticket.id}`}
               >
                 <div className="flex justify-between items-start mb-1">
                   <h4 className="font-bold text-sm">{ticket.subject}</h4>
                   {ticket.unreadUser && (
                     <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                   )}
                 </div>
                 <div className="mt-2 flex justify-between items-center text-[10px] text-muted-foreground">
                   <span>{new Date(ticket.lastUpdated).toLocaleDateString('ar-EG')}</span>
                   <span className={`px-2 py-0.5 rounded-full ${ticket.status === 'answered' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                     {ticket.status === 'answered' ? 'تم الرد' : 'مفتوح'}
                   </span>
                 </div>
               </div>
             ))}

             {!userTickets.length && (
               <div className="text-center p-4 text-muted-foreground text-sm">
                 لا توجد تذاكر. ابدأ محادثة جديدة.
               </div>
             )}
          </div>
          
          <div className="p-4 border-t border-border bg-accent/20">
            <h4 className="font-bold text-sm mb-2">فتح تذكرة جديدة</h4>
            <form onSubmit={handleCreateTicket} className="space-y-2">
              <Input 
                placeholder="الموضوع" 
                value={newSubject}
                onChange={e => setNewSubject(e.target.value)}
                className="h-8 text-sm"
                data-testid="input-subject"
              />
              <Input 
                placeholder="الرسالة..." 
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                className="h-8 text-sm"
                data-testid="input-message"
              />
              <Button size="sm" className="w-full" disabled={createTicketMutation.isPending} data-testid="button-create-ticket">
                {createTicketMutation.isPending ? 'جاري الإرسال...' : 'إرسال'}
              </Button>
            </form>
          </div>
        </Card>

        <Card className="lg:col-span-2 flex flex-col h-full card-shadow border-border bg-card/50">
          {selectedTicketId && ticketData ? (
            <>
              <CardHeader className="border-b border-border p-4 flex flex-row justify-between items-center">
                 <div>
                   <h3 className="font-bold text-lg">{ticketData.ticket.subject}</h3>
                   <span className="text-xs text-muted-foreground">ID: #{ticketData.ticket.id}</span>
                 </div>
              </CardHeader>
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {ticketData.messages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div className={`max-w-[80%] rounded-2xl p-3 ${
                        msg.sender === 'user' 
                          ? 'bg-accent text-foreground rounded-tr-none' 
                          : 'bg-primary text-primary-foreground rounded-tl-none'
                      }`}>
                        <div className="flex items-center gap-2 mb-1 opacity-80 text-xs">
                          {msg.sender === 'admin' ? (
                            <>
                              <ShieldCheck size={12} />
                              <span>الدعم الفني (Admin)</span>
                            </>
                          ) : (
                            <>
                              <User size={12} />
                              <span>أنت</span>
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
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              <div className="p-4 border-t border-border">
                <form onSubmit={handleReply} className="flex gap-2">
                  <Input 
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="اكتب ردك هنا..."
                    className="flex-1"
                    data-testid="input-reply"
                  />
                  <Button type="submit" size="icon" disabled={replyMutation.isPending} data-testid="button-send-reply">
                    <Send size={18} />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
              <MessageSquare size={48} className="mb-4 opacity-20" />
              <p>اختر تذكرة لعرض المحادثة</p>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
