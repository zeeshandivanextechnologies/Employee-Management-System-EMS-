import { Loader2 } from 'lucide-react';

export default function PageLoader({ text = 'Loading data...' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-500">
        <Loader2 size={18} className="animate-spin text-rose-600" />
        <span>{text}</span>
      </div>
    </div>
  );
}
