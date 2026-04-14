import { useState } from 'react';
import { X, Shield, Eye, MessageSquare, Sparkles, Package, Settings, Star, BarChart3, Edit, Trash2, Bell, ArrowLeft, Check, Loader2, Crown, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useMyProducts } from '@/hooks/useSupabase';
import { boostTiers } from '@/data/mock';
import { Input } from '@/components/ui/input';
import Inbox from '@/components/Inbox';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

type DashTab = 'my' | 'messages' | 'inbox' | 'analytics' | 'reviews' | 'boost' | 'settings' | 'notifications';

interface SellerDashboardProps {
  onClose: () => void;
}

export default function SellerDashboard({ onClose }: SellerDashboardProps) {
  const { user, session, updateProfile } = useAuth();
  const { products: myProducts, loading, deleteProduct } = useMyProducts();
  const [activeTab, setActiveTab] = useState<DashTab>('my');
  const [showSettings, setShowSettings] = useState(false);
  const [showBoost, setShowBoost] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [contactName, setContactName] = useState(user?.contact_name || '');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [payingTier, setPayingTier] = useState<string | null>(null);

  const totalViews = myProducts.reduce((sum: number, p: any) => sum + (p.views || 0), 0);
  const boostedCount = myProducts.filter((p: any) => p.boosted).length;

  const handleBoostPurchase = async (tierId: string) => {
    if (!selectedProduct) {
      toast.error('Select a product to boost first');
      return;
    }
    if (!session?.user) return;

    const tier = boostTiers.find(t => t.id === tierId);
    if (!tier) return;

    setPayingTier(tierId);
    try {
      const { data, error } = await supabase.functions.invoke('pesapal-payment', {
        body: {
          product_id: selectedProduct,
          tier_id: tierId,
          tier_price: tier.price,
          tier_name: tier.name,
          user_id: session.user.id,
          user_email: user?.email,
          callback_url: window.location.origin,
        },
      });

      if (error) throw error;

      if (data?.redirect_url) {
        window.open(data.redirect_url, '_blank');
        toast.success('Payment page opened. Complete payment to activate boost.');
      } else {
        toast.error('Failed to initiate payment');
      }
    } catch (err: any) {
      toast.error(err.message || 'Payment failed');
    } finally {
      setPayingTier(null);
    }
  };

  const tierColors: Record<string, string> = {
    starter: 'border-muted bg-card',
    basic: 'border-primary/30 bg-secondary',
    standard: 'border-primary bg-secondary',
    pro: 'border-accent bg-accent/5',
    premium: 'border-accent bg-accent/10',
    ultra: 'border-accent bg-gradient-to-br from-accent/10 to-primary/10',
    mega: 'border-accent bg-gradient-to-br from-accent/20 to-primary/20',
  };

  if (showSettings) {
    return (
      <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 p-3 bg-card border-b border-border">
            <button onClick={() => setShowSettings(false)}><ArrowLeft className="w-5 h-5 text-foreground" /></button>
            <h2 className="font-semibold text-foreground">Settings</h2>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Display Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Contact Name</label>
              <Input value={contactName} onChange={(e) => setContactName(e.target.value)} className="mt-1" />
            </div>
            <button
              onClick={async () => {
                try {
                  await updateProfile({ name, contact_name: contactName } as any);
                  setShowSettings(false);
                  toast.success('Profile updated!');
                } catch { toast.error('Failed to update'); }
              }}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-medium"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showBoost) {
    return (
      <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
        <div className="max-w-lg mx-auto pb-8">
          <div className="flex items-center gap-3 p-3 bg-card border-b border-border sticky top-0 z-10">
            <button onClick={() => setShowBoost(false)}><ArrowLeft className="w-5 h-5 text-foreground" /></button>
            <h2 className="font-semibold text-foreground">Boost Your Sales 🚀</h2>
          </div>

          {/* Product selector */}
          <div className="p-4">
            <label className="text-sm font-medium text-foreground block mb-2">Select product to boost:</label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {myProducts.map((p: any) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProduct(p.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg border text-left transition-colors ${
                    selectedProduct === p.id
                      ? 'border-primary bg-secondary'
                      : 'border-border bg-card'
                  }`}
                >
                  {p.images?.[0] && <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.currency} {Number(p.price).toLocaleString()}</p>
                  </div>
                  {selectedProduct === p.id && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
                  {p.boosted && <Badge variant="outline" className="text-accent border-accent text-[10px] flex-shrink-0">Active</Badge>}
                </button>
              ))}
              {myProducts.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Post a product first to boost it.</p>
              )}
            </div>
          </div>

          {/* Tier cards */}
          <div className="px-4 space-y-3">
            <p className="text-xs text-muted-foreground text-center">All payments processed securely via PesaPal</p>
            <p className="text-xs text-muted-foreground text-center">
              {selectedProduct
                ? 'Unlock tier benefits for the selected product once payment is complete.'
                : 'Select a product above to unlock tier benefits and improve your listing reach.'}
            </p>
            {boostTiers.map((tier, index) => {
              const isPopular = tier.id === 'standard' || tier.id === 'pro';
              return (
                <div
                  key={tier.id}
                  className={`border rounded-2xl p-4 space-y-3 relative ${tierColors[tier.id] || 'border-border bg-card'}`}
                >
                  {isPopular && (
                    <div className="absolute -top-2.5 left-4 bg-accent text-accent-foreground text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      POPULAR
                    </div>
                  )}
                  {tier.id === 'mega' && (
                    <div className="absolute -top-2.5 left-4 bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Crown className="w-3 h-3" /> BEST VALUE
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-foreground">{tier.name}</h3>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-primary">${tier.price}</span>
                      <span className="text-xs text-muted-foreground ml-1">USD</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {tier.target_views.toLocaleString()} views</span>
                    <span>·</span>
                    <span>{tier.duration_days} days</span>
                  </div>

                  <ul className="space-y-1.5">
                    {tier.benefits.map((b, i) => (
                      <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                        <Check className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleBoostPurchase(tier.id)}
                    disabled={!selectedProduct || payingTier === tier.id}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                      !selectedProduct
                        ? 'bg-muted text-muted-foreground cursor-not-allowed'
                        : isPopular || tier.id === 'mega'
                        ? 'bg-primary text-primary-foreground hover:opacity-90'
                        : 'bg-foreground text-background hover:opacity-90'
                    }`}
                  >
                    {payingTier === tier.id ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                    ) : (
                      <><Zap className="w-4 h-4" /> Unlock {tier.name.replace(/[^\w\s]/g, '').trim()}</>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'messages' || activeTab === 'inbox') {
    return (
      <div className="fixed inset-0 bg-background z-50">
        <Inbox fullScreen onClose={() => setActiveTab('my')} />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      <div className="max-w-lg mx-auto pb-20">
        <div className="flex items-center justify-between p-3 bg-card border-b border-border">
          <button onClick={onClose} className="inline-flex items-center gap-2 text-sm text-foreground font-medium">
            <ArrowLeft className="w-5 h-5" />
            Return
          </button>
          <h2 className="font-semibold text-foreground">Seller Dashboard</h2>
          <div className="w-10" />
        </div>

        <div className="p-4">
          <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg overflow-hidden">
              {user?.avatar_url ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" /> : user?.name?.[0] || 'U'}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-foreground">{user?.name}</span>
                {user?.verified && <Shield className="w-4 h-4 text-primary" />}
              </div>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>

        <div className="mx-4 bg-primary rounded-xl p-4">
          <p className="text-primary-foreground text-sm">Welcome back,</p>
          <p className="text-primary-foreground font-bold text-lg">{user?.name}</p>
          <p className="text-primary-foreground/70 text-xs">{user?.email}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 p-4">
          {[
            { icon: Package, label: 'Products', value: myProducts.length, color: 'text-primary' },
            { icon: Eye, label: 'Total Views', value: totalViews, color: 'text-info' },
            { icon: MessageSquare, label: 'Chats', value: 0, color: 'text-primary' },
            { icon: Sparkles, label: 'Boosted', value: boostedCount, color: 'text-accent' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-card border border-border rounded-xl p-3">
              <Icon className={`w-5 h-5 ${color} mb-1`} />
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <div className="px-4 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2 pb-2">
            {([
              { id: 'my', icon: Package, label: 'My' },
              { id: 'messages', icon: MessageSquare, label: 'Messages' },
              { id: 'inbox', icon: Bell, label: 'Inbox' },
              { id: 'analytics', icon: BarChart3, label: 'Analytics' },
              { id: 'reviews', icon: Star, label: 'Reviews' },
              { id: 'boost', icon: Sparkles, label: 'Boost' },
              { id: 'settings', icon: Settings, label: 'Settings' },
            ] as const).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => {
                  if (id === 'settings') setShowSettings(true);
                  else if (id === 'boost') setShowBoost(true);
                  else setActiveTab(id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">My Products</h3>
          </div>
          {loading ? (
            <div className="text-center text-muted-foreground text-sm py-4">Loading...</div>
          ) : myProducts.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm py-4">No products yet. Start selling!</div>
          ) : (
            <div className="space-y-3">
              {myProducts.map((p: any) => (
                <div key={p.id} className="bg-card border border-border rounded-xl p-3 flex gap-3">
                  {p.images?.[0] && <img src={p.images[0]} alt={p.title} className="w-16 h-16 rounded-lg object-cover" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-foreground truncate">{p.title}</h4>
                      {p.boosted && <Badge variant="outline" className="text-accent border-accent text-[10px]"><Sparkles className="w-2.5 h-2.5 mr-0.5" /> Boosted</Badge>}
                    </div>
                    <p className="text-sm font-bold text-primary">{p.currency} {Number(p.price).toLocaleString()}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1">
                      <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" /> {p.views} views</span>
                      <Badge variant="secondary" className="text-[10px]">{p.status}</Badge>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button className="flex items-center gap-1 text-xs text-foreground border border-border px-2 py-1 rounded-md">
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => { deleteProduct(p.id); toast.success('Product deleted'); }}
                        className="flex items-center gap-1 text-xs text-destructive border border-destructive/30 px-2 py-1 rounded-md"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
