
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { api, type GlobalAnnouncement } from '@/lib/store';
import { Bell, Calendar } from 'lucide-react';

export default function Updates() {
  const { data: announcement } = useQuery<GlobalAnnouncement | null>({
    queryKey: ['announcement'],
    queryFn: api.getActiveAnnouncement,
  });

  return (
    <Layout>
      <Card className="card-shadow border-border">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2 text-primary">
            <Bell size={20} />
            <CardTitle>التحديثات</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {announcement ? (
            <div className="space-y-4">
              <div className="p-6 bg-primary/10 border border-primary/30 rounded-lg">
                <h3 className="text-2xl font-bold text-primary mb-3">{announcement.title}</h3>
                <p className="text-lg text-foreground whitespace-pre-wrap leading-relaxed">
                  {announcement.message}
                </p>
                <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                  <Calendar size={16} />
                  <span>
                    {new Date(announcement.updatedAt).toLocaleDateString('ar-EG', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              لا توجد تحديثات في الوقت الحالي
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
