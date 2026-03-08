'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { MerchantTable } from '../../../components/MerchantTable';
import { apiGet, apiPatch } from '../../../lib/api';
import { AdminMerchant } from '../../../lib/types';

export default function MerchantsPage() {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin-merchants'],
    queryFn: () => apiGet<AdminMerchant[]>('/admin/merchants'),
    refetchInterval: 30000
  });

  const onToggleActive = async (merchant: AdminMerchant) => {
    setLoadingId(merchant.id);
    try {
      await apiPatch(`/admin/merchants/${merchant.id}`, { isActive: !merchant.isActive });
      await query.refetch();
    } finally {
      setLoadingId(null);
    }
  };

  if (query.isLoading) return <div>Loading merchants...</div>;
  if (query.error) return <div className="text-red-600">Failed to load merchants.</div>;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Merchants</h1>
      <MerchantTable merchants={query.data ?? []} onToggleActive={onToggleActive} loadingId={loadingId} />
    </div>
  );
}
