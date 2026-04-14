import { useState, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { countries } from '@/data/mock';
import { Camera, CheckCircle } from 'lucide-react';
import { uploadProfilePhoto } from '@/lib/storage';
import { toast } from 'sonner';

interface SellerSetupProps {
  onComplete: () => void;
}

export default function SellerSetup({ onComplete }: SellerSetupProps) {
  const { updateProfile, session } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [country, setCountry] = useState('');
  const [location, setLocation] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => { if (ev.target?.result) setAvatarPreview(ev.target.result as string); };
    reader.readAsDataURL(file);
  };

  const handleComplete = async () => {
    if (!session?.user) return;
    setSaving(true);
    try {
      let avatar_url: string | undefined;
      if (avatarFile) {
        avatar_url = await uploadProfilePhoto(session.user.id, avatarFile);
      }
      await updateProfile({
        name,
        contact_name: contactName,
        country,
        location,
        avatar_url: avatar_url || undefined,
        is_seller: true,
        terms_accepted: true,
      } as any);
      toast.success('Seller account created!');
      onComplete();
    } catch (err: any) {
      toast.error(err.message || 'Failed to set up seller account. Please try again.');
    }
    setSaving(false);
  };

  if (step === 1) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-sm w-full space-y-6">
          <h1 className="text-2xl font-bold text-foreground text-center">Set Up Your Store</h1>
          <p className="text-center text-muted-foreground text-sm">Fill in your seller information</p>
          <div className="flex justify-center">
            <button onClick={() => fileRef.current?.click()} className="relative">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-border">
                {avatarPreview ? <img src={avatarPreview} alt="" className="w-full h-full object-cover" /> : <Camera className="w-6 h-6 text-muted-foreground" />}
              </div>
              <span className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-1"><Camera className="w-3 h-3" /></span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>
          <Input placeholder="Store / Display Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Contact Name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full h-10 px-3 text-sm rounded-md border border-input bg-background text-foreground">
            <option value="">Select Country</option>
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <Input placeholder="Type your city/location" value={location} onChange={(e) => setLocation(e.target.value)} />
          <button onClick={() => setStep(2)} disabled={!name || !country || !location} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold disabled:opacity-50">Continue</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col p-6 overflow-y-auto">
      <div className="max-w-sm w-full mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-foreground text-center">Terms & Conditions</h1>
        <div className="bg-card border border-border rounded-xl p-4 text-xs text-muted-foreground space-y-3 max-h-60 overflow-y-auto">
          <p className="font-semibold text-foreground">Marketplace Seller Terms</p>
          <p>By registering as a seller, you agree to:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Provide accurate product descriptions and images</li>
            <li>Respond to buyer inquiries in a timely manner</li>
            <li>Not post fraudulent, stolen, or prohibited items</li>
            <li>Accept that the platform may remove listings that violate policies</li>
            <li>Understand that repeated violations may result in account suspension</li>
            <li>Be responsible for any applicable taxes on your sales</li>
            <li>Maintain honest and transparent pricing</li>
            <li>Respect buyer privacy and data</li>
          </ul>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="w-4 h-4 rounded border-input text-primary" />
          <span className="text-sm text-foreground">I accept the Terms & Conditions</span>
        </label>
        <button onClick={handleComplete} disabled={!termsAccepted || saving} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
          <CheckCircle className="w-5 h-5" /> {saving ? 'Setting up...' : 'Start Selling'}
        </button>
      </div>
    </div>
  );
}
