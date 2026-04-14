import { useState, useRef, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, Upload, X, Camera } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { categories } from '@/data/mock';
import { supabase } from '@/integrations/supabase/client';
import { uploadProductImage, compressImage } from '@/lib/storage';
import { toast } from 'sonner';

interface PostProductProps {
  onClose?: () => void;
  onPost?: () => void;
}

const currencyMap: Record<string, string> = {
  Kenya: 'KES', Nigeria: 'NGN', Tanzania: 'TZS', Uganda: 'UGX', Ghana: 'GHS', 'South Africa': 'ZAR',
};

export default function PostProduct({ onClose, onPost }: PostProductProps) {
  const { user, session } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('New');
  const [delivery, setDelivery] = useState('Negotiable');
  const [description, setDescription] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [posting, setPosting] = useState(false);

  const currency = user?.country ? currencyMap[user.country] || 'USD' : 'USD';

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files as FileList | null;
    if (!files) return;
    const remaining = 3 - imageFiles.length;
    const newFiles = Array.from(files as FileList).slice(0, remaining) as File[];
    setImageFiles(prev => [...prev, ...newFiles]);
    newFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) setImagePreviews(prev => [...prev, ev.target!.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== idx));
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title || !price || !category || imageFiles.length === 0 || !session?.user) return;

    setPosting(true);
    try {
      // First, analyze content with AI moderation
      const contentToAnalyze = `Title: ${title}\nPrice: ${currency} ${price}\nCategory: ${category}\nDescription: ${description}`;
      
      try {
        const { data: modResult } = await supabase.functions.invoke('moderate', {
          body: { action: 'analyze_content', user_id: session.user.id, content: contentToAnalyze },
        });
        
        if (modResult?.recommendation === 'restrict') {
          toast.error('This listing has been flagged and cannot be posted. Please review our terms.');
          setPosting(false);
          return;
        }
        if (modResult?.recommendation === 'warn') {
          toast.warning('This listing may violate our policies. It will be reviewed before approval.');
        }
      } catch {
        // If moderation fails, still allow posting
        console.warn('Moderation check failed, proceeding');
      }

      // Upload images with compression
      const imageUrls: string[] = [];
      for (const file of imageFiles) {
        const url = await uploadProductImage(session.user.id, file);
        imageUrls.push(url);
      }

      // Insert product
      const { error } = await supabase.from('products').insert({
        seller_id: session.user.id,
        title,
        price: parseFloat(price),
        currency,
        images: imageUrls,
        condition: condition as any,
        category,
        delivery,
        description,
      });

      if (error) throw error;
      toast.success('Product posted successfully!');
      onPost?.();
    } catch (err: any) {
      toast.error(err.message || 'Failed to post product');
    }
    setPosting(false);
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="flex items-center justify-between p-3 bg-card border-b border-border">
        <button onClick={onClose} className="inline-flex items-center gap-2 text-sm text-foreground font-medium">
          <ArrowLeft className="w-5 h-5" />
          Return
        </button>
        <h2 className="font-semibold text-foreground">Post a Product</h2>
        <div className="w-10" />
      </div>
      <form onSubmit={handleSubmit} className="p-4 space-y-4 max-w-lg mx-auto">
        <div>
          <label className="text-sm font-medium text-foreground">Photos (1-3)</label>
          <div className="flex gap-2 mt-2">
            {imagePreviews.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)} className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground rounded-full p-0.5">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {imagePreviews.length < 3 && (
              <button type="button" onClick={() => fileRef.current?.click()} className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary transition-colors">
                <Camera className="w-5 h-5" />
                <span className="text-[10px]">Add</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product title" className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Price ({currency})</label>
          <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm rounded-md border border-input bg-background text-foreground">
            <option value="">Select category</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Condition</label>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm rounded-md border border-input bg-background text-foreground">
            {['New', 'Like New', 'Good', 'Fair'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Delivery</label>
          <select value={delivery} onChange={(e) => setDelivery(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm rounded-md border border-input bg-background text-foreground">
            {['Free Delivery', 'Pickup Only', 'Negotiable'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your product..." className="mt-1 w-full text-sm border border-input rounded-md px-3 py-2 h-24 bg-background text-foreground resize-none" />
        </div>
        <button type="submit" disabled={posting || !title || !price || imageFiles.length === 0} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold disabled:opacity-50">
          {posting ? 'Posting...' : 'Post Product'}
        </button>
      </form>
    </div>
  );
}
