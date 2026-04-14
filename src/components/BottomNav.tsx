import { Home, ShoppingBag, PlusCircle, Mail, User, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type Tab = 'home' | 'products' | 'jobs' | 'sell' | 'inbox' | 'profile' | 'dashboard';

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  const { user } = useAuth();

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'sell', label: 'Sell', icon: <PlusCircle className="w-5 h-5" /> },
    { id: 'inbox', label: 'Inbox', icon: <Mail className="w-5 h-5" /> },
    ...(user?.is_seller
      ? [{ id: 'dashboard' as Tab, label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> }]
      : [{ id: 'profile' as Tab, label: 'Profile', icon: <User className="w-5 h-5" /> }]),
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40">
      <div className="flex justify-around items-center py-2 max-w-lg mx-auto safe-area-pb">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${
              active === tab.id
                ? 'text-primary'
                : 'text-muted-foreground'
            }`}
          >
            {tab.icon}
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
