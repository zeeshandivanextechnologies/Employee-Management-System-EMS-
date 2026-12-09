import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function AccountsSettings() {
  const [financialYear, setFinancialYear] = useState('2026-2027');
  const [payDay, setPayDay] = useState('1st of every month');
  const [defaultBank, setDefaultBank] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [pfRate, setPfRate] = useState('12');
  const [esiRate, setEsiRate] = useState('0.75');
  const [tdsEnabled, setTdsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    fetch(`${API_BASE}/payroll/accounts-settings`, { headers: getHeaders() })
      .then((r) => r.json())
      .then((data) => {
        const s = data?.settings;
        if (s) {
          if (s.financialYear) setFinancialYear(s.financialYear);
          if (s.payDay) setPayDay(s.payDay);
          if (s.defaultBank !== undefined) setDefaultBank(s.defaultBank);
          if (s.ifscCode !== undefined) setIfscCode(s.ifscCode);
          if (s.pfRate !== undefined) setPfRate(String(s.pfRate));
          if (s.esiRate !== undefined) setEsiRate(String(s.esiRate));
          if (s.tdsEnabled !== undefined) setTdsEnabled(Boolean(s.tdsEnabled));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch(`${API_BASE}/payroll/accounts-settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        financialYear,
        payDay,
        defaultBank,
        ifscCode,
        pfRate: Number(pfRate),
        esiRate: Number(esiRate),
        tdsEnabled,
      }),
    });
    if (res.ok) setSaved(true);
  };

  if (loading) {
    return <div className="p-6 text-slate-500">Loading accounts settings...</div>;
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Accounts Settings</h1>
        <p className="text-sm text-slate-500">
          Payroll configuration, bank setup, tax &amp; financial year
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Financial Year
            </label>
            <input
              type="text"
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Monthly Pay Day
            </label>
            <input
              type="text"
              value={payDay}
              onChange={(e) => setPayDay(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Company Disbursement Bank
            </label>
            <input
              type="text"
              value={defaultBank}
              onChange={(e) => setDefaultBank(e.target.value)}
              placeholder="e.g. HDFC Corporate"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Bank IFSC Code
            </label>
            <input
              type="text"
              value={ifscCode}
              onChange={(e) => setIfscCode(e.target.value)}
              placeholder="e.g. HDFC0001234"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              PF Rate (%)
            </label>
            <input
              type="number"
              step="0.01"
              value={pfRate}
              onChange={(e) => setPfRate(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              ESI Rate (%)
            </label>
            <input
              type="number"
              step="0.01"
              value={esiRate}
              onChange={(e) => setEsiRate(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={tdsEnabled}
            onChange={(e) => setTdsEnabled(e.target.checked)}
          />
          Enable Automatic TDS Deduction
        </label>

        {saved ? (
          <div className="text-sm text-emerald-700 font-semibold">
            Accounts settings saved successfully.
          </div>
        ) : null}

        <button
          type="submit"
          className="bg-blue-600 text-white rounded-lg px-5 py-2 text-sm font-semibold hover:bg-blue-700"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
