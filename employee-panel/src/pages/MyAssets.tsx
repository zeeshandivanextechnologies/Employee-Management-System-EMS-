import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function MyAssets() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const empCode = stored.employeeCode || '';
    fetch(`${baseUrl}/operations/assets${empCode ? `?employeeCode=${encodeURIComponent(empCode)}` : ''}`)
      .then((r) => r.json())
      .then((data) => setAssets(data.data || []))
      .catch(() => toast.error('Unable to load assets'))
      .finally(() => setLoading(false));
  }, [baseUrl, stored.employeeCode]);

  if (loading) {
    return <PageLoader text="Loading assets..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Assets</h1>
        <p className="text-sm text-slate-500 mt-1">Assigned laptops, hardware, and software licenses.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading assets...</div>
        ) : assets.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No assets assigned to you yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {assets.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{a.asset_name}</p>
                  <p className="text-xs text-slate-500">
                    {a.asset_code} • {a.category} • {a.serial_number || 'No S/N'}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
