import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { api, type GlobalAnnouncement } from '@/lib/store';
import { AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

export function GlobalAnnouncementModal() {
  const { data: announcement } = useQuery<GlobalAnnouncement | null>({
    queryKey: ['announcement'],
    queryFn: api.getActiveAnnouncement,
    staleTime: 60000,
  });
  
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (announcement && announcement.active) {
      const seenId = localStorage.getItem('seenAnnouncementId');
      if (seenId !== String(announcement.id)) {
        setIsOpen(true);
      }
    }
  }, [announcement]);

  const handleClose = () => {
    if (announcement) {
      localStorage.setItem('seenAnnouncementId', String(announcement.id));
    }
    setIsOpen(false);
  };

  if (!announcement || !announcement.active) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md border-yellow-500/20 bg-card">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center mb-4 text-yellow-500">
            <AlertTriangle size={24} />
          </div>
          <DialogTitle className="text-center text-xl text-yellow-500">{announcement.title}</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground py-4 leading-relaxed">
            {announcement.message}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button onClick={handleClose} className="w-full sm:w-auto bg-yellow-600 hover:bg-yellow-700 text-white" data-testid="button-close-announcement">
            فهمت، شكراً
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
