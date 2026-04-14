import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ReportModalProps {
  sellerName: string;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => void;
}

export default function ReportModal({ sellerName, onClose, onSubmit }: ReportModalProps) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');

  const reasons = ['Fake product', 'Scam / Fraud', 'Inappropriate content', 'Harassment', 'Spam', 'Other'];

  return (
    <div className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl w-full max-w-sm p-6 space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <button onClick={onClose} className="text-sm text-foreground font-medium">
            Return
          </button>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" /> Report Seller
          </h2>
          <div className="w-10" />
        </div>
        <p className="text-sm text-muted-foreground">Report <strong>{sellerName}</strong></p>
        <div className="space-y-2">
          {reasons.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`w-full text-left text-sm px-3 py-2 rounded-md border transition-colors ${
                reason === r ? 'border-primary bg-secondary text-secondary-foreground' : 'border-border text-foreground'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Additional details (optional)..."
          className="w-full text-sm border border-input rounded-md px-3 py-2 h-20 bg-background text-foreground resize-none"
        />
        <button
          onClick={() => { if (reason) onSubmit(reason, details); }}
          disabled={!reason}
          className="w-full bg-destructive text-destructive-foreground py-2.5 rounded-lg font-medium disabled:opacity-50"
        >
          Submit Report
        </button>
      </div>
    </div>
  );
}
