export default function PageLoader({ text = 'Loading data...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full gap-4">
      <div className="relative flex items-center justify-center w-14 h-14">
        <div className="absolute inset-0 rounded-full border-4 border-rose-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-rose-600 border-r-rose-400 animate-spin" />
        <div className="w-6 h-6 rounded-full bg-rose-50 flex items-center justify-center shadow-xs">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
        </div>
      </div>
      <div className="text-center space-y-1">
        <p className="text-sm font-semibold text-slate-700">{text}</p>
        <div className="flex items-center justify-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-bounce [animation-delay:0ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce [animation-delay:150ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}
