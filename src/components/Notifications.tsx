import { ArrowLeft, Bell } from 'lucide-react';
import { useNotifications } from '@/hooks/useSupabase';

interface NotificationsProps {
  onClose: () => void;
}

export default function Notifications({ onClose }: NotificationsProps) {
  const { notifications, unreadCount, markRead } = useNotifications();

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between p-3 bg-card border-b border-border">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="inline-flex items-center gap-2 text-sm text-foreground font-medium">
              <ArrowLeft className="w-5 h-5" />
              Return
            </button>
            {unreadCount > 0 && (
              <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full px-1.5 py-0.5">{unreadCount}</span>
            )}
          </div>
          <div className="w-10" />
        </div>
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">No notifications yet</div>
        ) : (
          <div className="divide-y divide-border">
            {notifications.map((n: any) => (
              <button key={n.id} onClick={() => markRead(n.id)} className={`w-full p-4 text-left ${n.read ? '' : 'bg-secondary/50'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${n.read ? 'bg-muted' : 'bg-primary'}`}>
                    <Bell className={`w-4 h-4 ${n.read ? 'text-muted-foreground' : 'text-primary-foreground'}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.body}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
