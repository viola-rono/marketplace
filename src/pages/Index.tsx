import { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Bell, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProducts, getOrCreateConversation, submitReport, useNotifications } from '@/hooks/useSupabase';
import ProductCard from '@/components/ProductCard';
import ProductDetail from '@/components/ProductDetail';
import SearchBar from '@/components/SearchBar';
import BottomNav from '@/components/BottomNav';
import AuthModal from '@/components/AuthModal';
import ReportModal from '@/components/ReportModal';
import PostProduct from '@/components/PostProduct';
import Inbox from '@/components/Inbox';
import SellerDashboard from '@/components/SellerDashboard';
import SellerSetup from '@/components/SellerSetup';
import Notifications from '@/components/Notifications';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import { toast } from 'sonner';

type Tab = 'home' | 'products' | 'jobs' | 'sell' | 'inbox' | 'profile' | 'dashboard';

export default function Index() {
  const { user, session, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('home');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [reportProduct, setReportProduct] = useState<any | null>(null);
  const [showSellerSetup, setShowSellerSetup] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [openConversationId, setOpenConversationId] = useState<string | null>(null);
  const loaderRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');

  const { products, loading, hasMore, loadMore, refetch } = useProducts({
    query,
    location: locationFilter,
    country: countryFilter,
  });
  const { unreadCount } = useNotifications();

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) loadMore(); },
      { threshold: 0.1 }
    );
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleMessage = async (product: any) => {
    if (!session?.user) { setShowAuth(true); return; }
    try {
      const conv = await getOrCreateConversation(product.id, session.user.id, product.seller_id);
      setOpenConversationId(conv.id);
      setTab('inbox');
    } catch (err: any) {
      toast.error(err.message || 'Failed to start conversation');
    }
  };

  const handleReport = (product: any) => {
    if (!session?.user) { setShowAuth(true); return; }
    setReportProduct(product);
  };

  const handleSell = () => {
    if (!session?.user) { setShowAuth(true); return; }
    if (!user?.is_seller) { setShowSellerSetup(true); return; }
    setTab('sell');
  };

  const handleTabChange = (t: Tab) => {
    if (t === 'sell') { handleSell(); return; }
    if (t === 'inbox' && !session?.user) { setShowAuth(true); return; }
    if (t === 'dashboard') { setTab('dashboard'); return; }
    setOpenConversationId(null);
    setTab(t);
  };

  if (showSellerSetup) {
    return <SellerSetup onComplete={() => { setShowSellerSetup(false); setTab('dashboard'); }} />;
  }

  if (tab === 'sell' && user?.is_seller) {
    return <PostProduct onClose={() => setTab('home')} onPost={() => { toast.success('Product posted!'); refetch(); setTab('home'); }} />;
  }

  if (tab === 'dashboard' && user?.is_seller) {
    return <SellerDashboard onClose={() => setTab('home')} />;
  }

  if (tab === 'inbox') {
    return (
      <div className="min-h-screen bg-background">
        <Inbox fullScreen onClose={() => setTab('home')} initialConversationId={openConversationId || undefined} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="bg-primary px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-7 h-7 text-primary-foreground" />
          <div>
            <h1 className="text-lg font-bold text-primary-foreground leading-tight">SokoMtaani</h1>
            <p className="text-[10px] text-primary-foreground/70">Kenya's Marketplace</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {session?.user && (
            <>
              <button onClick={() => setShowNotifications(true)} className="p-2 text-primary-foreground relative">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />}
              </button>
              {user?.is_seller && (
                <button onClick={() => setTab(tab === 'dashboard' ? 'home' : 'dashboard')} className="p-2 text-primary-foreground">
                  <LayoutDashboard className="w-5 h-5" />
                </button>
              )}
              <button onClick={logout} className="p-2 text-primary-foreground">
                <LogOut className="w-5 h-5" />
              </button>
            </>
          )}
          {!session?.user && (
            <button onClick={() => setShowAuth(true)} className="text-primary-foreground text-sm font-medium flex items-center gap-1">
              <User className="w-4 h-4" /> Sign In
            </button>
          )}
        </div>
      </header>

      <SearchBar query={query} location={locationFilter} country={countryFilter} onQueryChange={setQuery} onLocationChange={setLocationFilter} onCountryChange={setCountryFilter} />

      <div className="grid grid-cols-2 gap-3 px-3">
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} onViewDetails={setSelectedProduct} onMessage={handleMessage} onReport={handleReport} />
        ))}
      </div>

      {products.length === 0 && !loading && (
        <div className="py-12 text-center text-muted-foreground">
          <p className="text-sm">No products found. Be the first to sell!</p>
        </div>
      )}

      <div ref={loaderRef} className="py-8 flex justify-center">
        {loading && <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
        {!hasMore && products.length > 0 && <p className="text-sm text-muted-foreground">No more products</p>}
      </div>

      <BottomNav active={tab} onChange={handleTabChange} />

      {selectedProduct && (
        <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)} onMessage={handleMessage} onReport={handleReport} />
      )}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {reportProduct && (
        <ReportModal
          sellerName={reportProduct.profiles?.name || 'Seller'}
          onClose={() => setReportProduct(null)}
          onSubmit={async (reason, details) => {
            try {
              await submitReport(session!.user.id, reportProduct.seller_id, reportProduct.id, reason, details);
              toast.success('Report submitted. We will review it.');
            } catch { toast.error('Failed to submit report'); }
            setReportProduct(null);
          }}
        />
      )}
      {showNotifications && <Notifications onClose={() => setShowNotifications(false)} />}
      <PWAInstallPrompt />
    </div>
  );
}
