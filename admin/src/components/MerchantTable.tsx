'use client';

import { AdminMerchant } from '../lib/types';

type Props = {
  merchants: AdminMerchant[];
  onToggleActive: (merchant: AdminMerchant) => Promise<void>;
  loadingId?: string | null;
};

export function MerchantTable({ merchants, onToggleActive, loadingId }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-left">
          <tr>
            {['Name', 'Area', 'Status', 'Online', 'Commission Rate', 'Total Orders', 'Actions'].map((h) => (
              <th key={h} className="px-4 py-3 font-semibold text-slate-700">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {merchants.map((merchant) => (
            <tr key={merchant.id} className="border-t border-slate-100">
              <td className="px-4 py-3">{merchant.name}</td>
              <td className="px-4 py-3">{merchant.location?.area ?? '-'}</td>
              <td className="px-4 py-3">{merchant.isActive ? 'Active' : 'Inactive'}</td>
              <td className="px-4 py-3">{merchant.isOnline ? 'Online' : 'Offline'}</td>
              <td className="px-4 py-3">{merchant.commissionRate}%</td>
              <td className="px-4 py-3">{merchant.totalOrders}</td>
              <td className="px-4 py-3">
                <button
                  disabled={loadingId === merchant.id}
                  onClick={() => onToggleActive(merchant)}
                  className={`rounded px-3 py-1 text-xs font-semibold text-white ${merchant.isActive ? 'bg-red-600' : 'bg-green-600'} disabled:opacity-50`}
                >
                  {loadingId === merchant.id ? 'Saving...' : merchant.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
