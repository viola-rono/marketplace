import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

// ============ Products Hook ============
export function useProducts(filters?: { query?: string; location?: string; country?: string; category?: string }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 12;

  const fetchProducts = useCallback(async (pageNum: number, append = false) => {
    setLoading(true);
    let query = supabase
      .from('products')
      .select('*, profiles!products_seller_id_fkey(name, location, country, avatar_url, verified)')
      .eq('status', 'approved')
      .order('boosted', { ascending: false })
      .order('created_at', { ascending: false })
      .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

    if (filters?.query) {
      query = query.ilike('title', `%${filters.query}%`);
    }
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    const { data, error } = await query;

    if (!error && data) {
      let filtered = data;
      if (filters?.location) {
        filtered = filtered.filter((p: any) =>
          p.profiles?.location?.toLowerCase().includes(filters.location!.toLowerCase())
        );
      }
      if (filters?.country) {
        filtered = filtered.filter((p: any) =>
          p.profiles?.country === filters.country
        );
      }

      if (append) {
        setProducts(prev => [...prev, ...filtered]);
      } else {
        setProducts(filtered);
      }
      setHasMore(data.length === PAGE_SIZE);
    }
    setLoading(false);
  }, [filters?.query, filters?.location, filters?.country, filters?.category]);

  useEffect(() => {
    setPage(0);
    setProducts([]);
    fetchProducts(0);
  }, [fetchProducts]);

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage, true);
  }, [page, loading, hasMore, fetchProducts]);

  return { products, loading, hasMore, loadMore, refetch: () => fetchProducts(0) };
}

// ============ Conversations Hook ============
export function useConversations() {
  const { session } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    if (!session?.user) { setLoading(false); return; }
    const { data } = await supabase
      .from('conversations')
      .select(`
        *,
        products(title, images, price, currency),
        buyer:profiles!conversations_buyer_id_fkey(name, avatar_url),
        seller:profiles!conversations_seller_id_fkey(name, avatar_url)
      `)
      .or(`buyer_id.eq.${session.user.id},seller_id.eq.${session.user.id}`)
      .order('updated_at', { ascending: false });

    if (data) setConversations(data);
    setLoading(false);
  }, [session?.user?.id]);

  useEffect(() => {
    fetchConversations();

    const channel = supabase
      .channel('conversations-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchConversations]);

  return { conversations, loading, refetch: fetchConversations };
}

// ============ Messages Hook ============
export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) { setMessages([]); setLoading(false); return; }

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
      setLoading(false);
    };
    fetchMessages();

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      }, (payload: RealtimePostgresChangesPayload<any>) => {
        setMessages(prev => {
          if (prev.some(m => m.id === (payload.new as any).id)) return prev;
          return [...prev, payload.new];
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId]);

  const sendMessage = async (content: string, senderId: string) => {
    if (!conversationId) return;
    const { error } = await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content,
    });
    if (error) throw error;

    await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId);
  };

  return { messages, loading, sendMessage };
}

// ============ Reviews Hook (with realtime) ============
export function useReviews(productId: string | null) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    if (!productId) { setReviews([]); setLoading(false); return; }
    const { data } = await supabase
      .from('reviews')
      .select(`*, profiles!reviews_user_id_fkey(name, avatar_url), review_replies(*, profiles!review_replies_user_id_fkey(name, avatar_url))`)
      .eq('product_id', productId)
      .order('created_at', { ascending: false });
    if (data) setReviews(data);
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    fetchReviews();

    if (!productId) return;

    // Real-time subscription for reviews
    const channel = supabase
      .channel(`reviews-${productId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'reviews',
        filter: `product_id=eq.${productId}`,
      }, () => {
        fetchReviews();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchReviews, productId]);

  const addReview = async (userId: string, rating: number, comment: string) => {
    if (!productId) return;
    const { error } = await supabase.from('reviews').insert({
      product_id: productId,
      user_id: userId,
      rating,
      comment,
    });
    if (error) throw error;
    await fetchReviews();
  };

  const addReply = async (reviewId: string, userId: string, comment: string) => {
    const { error } = await supabase.from('review_replies').insert({
      review_id: reviewId,
      user_id: userId,
      comment,
    });
    if (error) throw error;
    await fetchReviews();
  };

  return { reviews, loading, addReview, addReply };
}

// ============ Notifications Hook ============
export function useNotifications() {
  const { session } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!session?.user) return;

    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) {
        setNotifications(data);
        setUnreadCount(data.filter((n: any) => !n.read).length);
      }
    };
    fetchNotifications();

    const channel = supabase
      .channel('notifications-changes')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${session.user.id}`,
      }, () => {
        fetchNotifications();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [session?.user?.id]);

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return { notifications, unreadCount, markRead };
}

// ============ Start/Get Conversation ============
export async function getOrCreateConversation(productId: string, buyerId: string, sellerId: string) {
  if (buyerId === sellerId) {
    throw new Error("You can't message yourself");
  }

  const { data: existing } = await supabase
    .from('conversations')
    .select('*')
    .eq('product_id', productId)
    .eq('buyer_id', buyerId)
    .eq('seller_id', sellerId)
    .single();

  if (existing) return existing;

  const { data, error } = await supabase
    .from('conversations')
    .insert({ product_id: productId, buyer_id: buyerId, seller_id: sellerId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============ Track Product View ============
export async function trackProductView(productId: string, viewerId?: string) {
  if (!viewerId) return;
  try {
    await supabase.from('product_views').insert({ product_id: productId, viewer_id: viewerId });
    await supabase.rpc('increment_product_views', { p_product_id: productId });
  } catch {
    // Silently fail view tracking
  }
}

// ============ Submit Report ============
export async function submitReport(reporterId: string, reportedUserId: string, productId: string | null, reason: string, details: string) {
  const { error } = await supabase.from('reports').insert({
    reporter_id: reporterId,
    reported_user_id: reportedUserId,
    product_id: productId,
    reason,
    details,
  });
  if (error) throw error;
}

// ============ My Products Hook ============
export function useMyProducts() {
  const { session } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('seller_id', session.user.id)
        .order('created_at', { ascending: false });
      if (data) setProducts(data);
      setLoading(false);
    };
    fetch();
  }, [session?.user?.id]);

  const deleteProduct = async (id: string) => {
    await supabase.from('products').delete().eq('id', id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return { products, loading, deleteProduct };
}
