import { useEffect, useState } from 'react';
import { Search, Plus, Download, X } from 'lucide-react';

export interface Column {
  key: string;
  label: string;
}

interface PageShellProps {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  columns: Column[];
  rows: Record<string, string>[];
}

export default function PageShell({
  title,
  subtitle,
  actionLabel = 'Add New',
  onAction,
  columns,
  rows,
}: PageShellProps) {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<Record<string, string>[]>(rows);

  useEffect(() => {
    setData(rows);
  }, [rows]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  const filtered = data.filter((row) =>
    Object.values(row).some((val) => val.toLowerCase().includes(query.toLowerCase()))
  );

  const handleOpenModal = () => {
    const initial: Record<string, string> = {};
    columns.forEach((col) => {
      initial[col.key] = col.key === 'status' ? 'Pending' : '';
    });
    setFormValues(initial);
    setModalOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setData((prev) => [formValues, ...prev]);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition cursor-pointer">
            <Download size={16} />
            Export
          </button>
          <button
            onClick={onAction ?? handleOpenModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Plus size={16} />
            {actionLabel}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search records..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            Showing {filtered.length} of {data.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                {columns.map((col) => (
                  <th key={col.key} className="py-3 px-5 font-semibold whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  {columns.map((col) => (
                    <td key={col.key} className="py-3.5 px-5 text-slate-700 whitespace-nowrap">
                      {col.key === 'status' ? (
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                          {row[col.key]}
                        </span>
                      ) : (
                        row[col.key]
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{actionLabel}</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {columns.map((col) => (
                  <div key={col.key}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {col.label}
                    </label>
                    <input
                      type="text"
                      required
                      value={formValues[col.key] || ''}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, [col.key]: e.target.value }))
                      }
                      placeholder={`Enter ${col.label.toLowerCase()}`}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
