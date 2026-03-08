'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { OrderTable } from '../../../components/OrderTable';
import { apiGet, apiPost } from '../../../lib/api';
import { AdminOrder } from '../../../lib/types';

const statusOptions = ['ALL', 'PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP', 'COMPLETED', 'CANCELLED'];

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');

  const query = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => apiGet<AdminOrder[]>('/admin/orders'),
    refetchInterval: 30000
  });

  const filteredOrders = useMemo(() => {
    const orders = query.data ?? [];
    if (statusFilter === 'ALL') return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [query.data, statusFilter]);

  const onRefund = async (orderId: string, amount: number, reason: string) => {
    await apiPost(`/admin/orders/${orderId}/refund`, { amount, reason });
    await query.refetch();
  };

  if (query.isLoading) return <div>Loading orders...</div>;
  if (query.error) return <div className="text-red-600">Failed to load orders.</div>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <OrderTable orders={filteredOrders} onRefund={onRefund} />
    </div>
  );
}
