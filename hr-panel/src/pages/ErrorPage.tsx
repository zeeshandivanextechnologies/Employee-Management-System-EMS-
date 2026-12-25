import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Home, RefreshCw } from 'lucide-react';

interface ErrorPageProps {
  code?: string | number;
  title?: string;
  message?: string;
}

export default function ErrorPage({
  code = '404',
  title = 'Page Not Found',
  message = "Sorry, the page you are looking for doesn't exist or may have been moved.",
}: ErrorPageProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="relative max-w-lg w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-10 text-center overflow-hidden">
        {/* Soft Rose Ambient Glow */}
        <div className="absolute -top-20 -right-20 w-52 h-52 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-52 h-52 rounded-full bg-rose-400/10 blur-3xl pointer-events-none" />

        <div className="relative space-y-5">
          {/* Icon Badge */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shadow-xs">
            <AlertTriangle size={30} />
          </div>

          {/* Error Code */}
          <div>
            <p className="text-6xl sm:text-7xl font-black tracking-tight bg-gradient-to-r from-rose-600 to-rose-400 bg-clip-text text-transparent">
              {code}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-2">{title}</h1>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed max-w-sm mx-auto">
              {message}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition cursor-pointer"
            >
              <ArrowLeft size={16} />
              Go Back
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <Home size={16} />
              Back to Dashboard
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold transition cursor-pointer"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
