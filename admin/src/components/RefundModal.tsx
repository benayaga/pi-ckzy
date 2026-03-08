'use client';

import { useState } from 'react';

type Props = {
  open: boolean;
  orderTotal: number;
  onClose: () => void;
  onConfirm: (amount: number, reason: string) => Promise<void>;
};

export function RefundModal({ open, orderTotal, onClose, onConfirm }: Props) {
  const [amount, setAmount] = useState(String(orderTotal));
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      await onConfirm(Number(amount), reason);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-5">
        <h3 className="text-lg font-semibold">Issue Refund</h3>
        <label className="mt-4 block text-sm font-medium">Amount (₹)</label>
        <input className="mt-1 w-full rounded-lg border border-slate-300 p-2" value={amount} onChange={(e) => setAmount(e.target.value)} />

        <label className="mt-4 block text-sm font-medium">Reason</label>
        <textarea className="mt-1 w-full rounded-lg border border-slate-300 p-2" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-lg bg-slate-200 p-2 font-medium">Cancel</button>
          <button onClick={submit} disabled={loading} className="flex-1 rounded-lg bg-slate-900 p-2 font-semibold text-white disabled:opacity-50">
            {loading ? 'Processing...' : 'Confirm Refund'}
          </button>
        </div>
      </div>
    </div>
  );
}
