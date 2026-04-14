import { useState, useEffect } from 'react';
import { X, Star, Send, MessageCircle, ChevronDown, ChevronUp, MapPin, Shield, Eye, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useReviews, trackProductView } from '@/hooks/useSupabase';
import { toast } from 'sonner';

interface ProductDetailProps {
  product: any;
  onClose: () => void;
  onMessage: (product: any) => void;
  onReport: (product: any) => void;
}

export default function ProductDetail({ product, onClose, onMessage, onReport }: ProductDetailProps) {
  const { user, session } = useAuth();
  const { reviews, loading, addReview, addReply } = useReviews(product.id);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());

  useEffect(() => {
    trackProductView(product.id, session?.user?.id);
  }, [product.id, session?.user?.id]);

  const toggleReplies = (id: string) => {
    setExpandedReplies(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleAddReview = async () => {
    if (!session?.user || !newReview.trim()) return;
    try {
      await addReview(session.user.id, newRating, newReview);
      setNewReview('');
      setNewRating(5);
      toast.success('Review posted!');
    } catch {
      toast.error('Failed to post review');
    }
  };

  const handleAddReply = async (reviewId: string) => {
    if (!session?.user || !replyText.trim()) return;
    try {
      await addReply(reviewId, session.user.id, replyText);
      setReplyText('');
      setReplyingTo(null);
      toast.success('Reply posted!');
    } catch {
      toast.error('Failed to post reply');
    }
  };

  const seller = product.profiles;

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      <div className="max-w-lg mx-auto">
        <div className="sticky top-0 bg-card z-10 flex items-center justify-between p-3 border-b border-border">
          <h2 className="font-semibold text-foreground">Product Details</h2>
          <button onClick={onClose} className="p-1"><X className="w-5 h-5" /></button>
        </div>

        {product.images?.[0] && (
          <img src={product.images[0]} alt={product.title} className="w-full h-64 object-cover" />
        )}

        <div className="p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-foreground">{product.title}</h1>
              <Badge variant="secondary">{product.condition}</Badge>
            </div>
            <p className="text-2xl font-bold text-primary mt-1">{product.currency} {Number(product.price).toLocaleString()}</p>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {product.views} views</span>
            {seller?.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {seller.location}</span>}
          </div>

          {product.description && <p className="text-sm text-foreground">{product.description}</p>}
          <p className="text-sm text-muted-foreground">Delivery: {product.delivery}</p>

          {/* Seller Info */}
          {seller && (
            <div className="bg-secondary rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold overflow-hidden">
                  {seller.avatar_url ? <img src={seller.avatar_url} alt="" className="w-full h-full object-cover" /> : seller.name?.[0]}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-sm text-foreground">{seller.name}</span>
                    {seller.verified && <Shield className="w-4 h-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{seller.location}, {seller.country}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={() => onMessage(product)} className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-lg font-medium">
              <MessageCircle className="w-4 h-4" /> Message Seller
            </button>
            <button onClick={() => onReport(product)} className="px-4 py-2.5 border border-destructive text-destructive rounded-lg text-sm font-medium">
              <AlertTriangle className="w-4 h-4" />
            </button>
          </div>

          {/* Reviews */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">Reviews ({reviews.length})</h3>
            {reviews.map((review: any) => (
              <div key={review.id} className="bg-card border border-border rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                      {review.profiles?.name?.[0] || '?'}
                    </div>
                    <span className="text-sm font-medium text-foreground">{review.profiles?.name}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-accent text-accent' : 'text-muted'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-foreground">{review.comment}</p>

                {review.review_replies?.length > 0 && (
                  <button onClick={() => toggleReplies(review.id)} className="text-xs text-primary flex items-center gap-1">
                    {expandedReplies.has(review.id) ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    {review.review_replies.length} {review.review_replies.length === 1 ? 'reply' : 'replies'}
                  </button>
                )}

                {expandedReplies.has(review.id) && review.review_replies?.map((reply: any) => (
                  <div key={reply.id} className="ml-4 pl-3 border-l-2 border-primary/20">
                    <p className="text-xs font-medium text-foreground">{reply.profiles?.name}</p>
                    <p className="text-xs text-muted-foreground">{reply.comment}</p>
                  </div>
                ))}

                {session?.user && (
                  replyingTo === review.id ? (
                    <div className="flex gap-2 mt-1">
                      <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write a reply..." className="flex-1 text-xs border border-input rounded-md px-2 py-1.5 bg-background text-foreground" />
                      <button onClick={() => handleAddReply(review.id)} className="text-primary"><Send className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <button onClick={() => setReplyingTo(review.id)} className="text-xs text-primary">Reply</button>
                  )
                )}
              </div>
            ))}

            {session?.user && (
              <div className="space-y-2 pt-2">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <button key={i} onClick={() => setNewRating(i + 1)}>
                      <Star className={`w-5 h-5 ${i < newRating ? 'fill-accent text-accent' : 'text-muted'}`} />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newReview} onChange={(e) => setNewReview(e.target.value)} placeholder="Write a review..." className="flex-1 text-sm border border-input rounded-md px-3 py-2 bg-background text-foreground" />
                  <button onClick={handleAddReview} className="bg-primary text-primary-foreground px-4 rounded-md text-sm font-medium">Post</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
