'use client';

import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../../lib/api';
import { AdminMerchant, AdminOrder } from '../../../lib/types';

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const ordersQuery = useQuery({
    queryKey: ['admin-orders-dashboard'],
    queryFn: () => apiGet<AdminOrder[]>('/admin/orders'),
    refetchInterval: 30000
  });

  const merchantsQuery = useQuery({
    queryKey: ['admin-merchants-dashboard'],
    queryFn: () => apiGet<AdminMerchant[]>('/admin/merchants'),
    refetchInterval: 30000
  });

  if (ordersQuery.isLoading || merchantsQuery.isLoading) return <div>Loading dashboard...</div>;
  if (ordersQuery.error || merchantsQuery.error) return <div className="text-red-600">Failed to load dashboard data.</div>;

  const orders = ordersQuery.data ?? [];
  const merchants = merchantsQuery.data ?? [];

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const todayOrders = orders.filter((order) => new Date(order.createdAt) >= startOfToday);
  const revenueToday = todayOrders.reduce((acc, order) => acc + Number(order.total ?? 0), 0);
  const pendingOrders = orders.filter((order) => ['PLACED', 'CONFIRMED'].includes(order.status)).length;
  const activeMerchants = merchants.filter((merchant) => merchant.isActive).length;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders Today" value={todayOrders.length} />
        <StatCard label="Revenue Today (₹)" value={`₹${revenueToday.toFixed(2)}`} />
        <StatCard label="Active Merchants" value={activeMerchants} />
        <StatCard label="Pending Orders" value={pendingOrders} />
      </div>
    </div>
  );
}
