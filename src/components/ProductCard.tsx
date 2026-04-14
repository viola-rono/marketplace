import { Heart, Eye, MessageCircle, AlertTriangle, Tag, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: any;
  onViewDetails: (product: any) => void;
  onMessage: (product: any) => void;
  onReport: (product: any) => void;
}

export default function ProductCard({ product, onViewDetails, onMessage, onReport }: ProductCardProps) {
  const seller = product.profiles;

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-sm border border-border animate-fade-in">
      <div className="relative">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.title} className="w-full h-40 object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-40 bg-muted flex items-center justify-center text-muted-foreground text-sm">No image</div>
        )}
        <button className="absolute top-2 left-2 p-1.5 bg-card/80 rounded-full backdrop-blur-sm">
          <Heart className="w-4 h-4 text-muted-foreground" />
        </button>
        <Badge variant="secondary" className="absolute bottom-2 left-2 text-xs bg-primary text-primary-foreground">
          {product.condition}
        </Badge>
        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-card/80 backdrop-blur-sm rounded-full px-2 py-0.5 text-xs text-muted-foreground">
          <Eye className="w-3 h-3" /> {product.views || 0}
        </div>
        {product.boosted && (
          <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground text-xs">Sponsored</Badge>
        )}
      </div>
      <div className="p-3 space-y-1.5">
        <h3 className="font-semibold text-sm text-card-foreground truncate">{product.title}</h3>
        <p className="text-primary font-bold text-base">{product.currency} {Number(product.price).toLocaleString()}</p>
        {seller && (
          <>
            <p className="text-xs text-muted-foreground">{seller.name}</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span>{seller.location} · {seller.country}</span>
            </div>
          </>
        )}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Tag className="w-3 h-3" />
          <span>{product.category}</span>
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={() => onMessage(product)} className="flex-1 flex items-center justify-center gap-1 bg-primary text-primary-foreground text-xs py-2 rounded-md font-medium hover:opacity-90 transition-opacity">
            <MessageCircle className="w-3.5 h-3.5" /> Message
          </button>
        </div>
        <div className="flex justify-between pt-1">
          <button onClick={() => onViewDetails(product)} className="text-xs text-primary font-medium flex items-center gap-1">
            <Eye className="w-3 h-3" /> View Details
          </button>
          <button onClick={() => onReport(product)} className="text-xs text-destructive font-medium flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Report
          </button>
        </div>
      </div>
    </div>
  );
}
