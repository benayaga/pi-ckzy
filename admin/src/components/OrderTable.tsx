'use client';

import { Fragment, useState } from 'react';
import { AdminOrder } from '../lib/types';
import { RefundModal } from './RefundModal';

type Props = {
  orders: AdminOrder[];
  onRefund: (orderId: string, amount: number, reason: string) => Promise<void>;
};

export function OrderTable({ orders, onRefund }: Props) {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [refundOrder, setRefundOrder] = useState<AdminOrder | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              {['Order Number', 'Customer Phone', 'Merchant', 'Status', 'Total (₹)', 'Pickup Time', 'Created At'].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold text-slate-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <Fragment key={order.id}>
                <tr
                  className="cursor-pointer border-t border-slate-100"
                  onClick={() => setExpandedOrderId((current) => (current === order.id ? null : order.id))}
                >
                  <td className="px-4 py-3">{order.orderNumber}</td>
                  <td className="px-4 py-3">{order.customer?.phone ?? '-'}</td>
                  <td className="px-4 py-3">{order.merchant?.name ?? '-'}</td>
                  <td className="px-4 py-3">{order.status}</td>
                  <td className="px-4 py-3">₹{order.total}</td>
                  <td className="px-4 py-3">{new Date(order.pickupTime).toLocaleString()}</td>
                  <td className="px-4 py-3">{new Date(order.createdAt).toLocaleString()}</td>
                </tr>
                {expandedOrderId === order.id && (
                  <tr className="bg-slate-50">
                    <td colSpan={7} className="px-4 py-4">
                      <h4 className="font-semibold">Items</h4>
                      <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
                        {(order.items ?? []).map((item) => (
                          <li key={item.id}>{item.name} x{item.quantity} — ₹{item.price * item.quantity}</li>
                        ))}
                      </ul>
                      <button onClick={() => setRefundOrder(order)} className="mt-3 rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                        Issue Refund
                      </button>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <RefundModal
        open={!!refundOrder}
        orderTotal={refundOrder?.total ?? 0}
        onClose={() => setRefundOrder(null)}
        onConfirm={(amount, reason) => onRefund(refundOrder!.id, amount, reason)}
      />
    </>
  );
}
