import { create } from 'zustand';
import type { MerchantOrder, MerchantOrderStatus } from '../types';

type OrdersState = {
  activeOrders: MerchantOrder[];
  setOrders: (orders: MerchantOrder[]) => void;
  addOrderToTop: (order: MerchantOrder) => void;
  updateOrderStatus: (orderId: string, status: MerchantOrderStatus) => void;
};

export const useOrdersStore = create<OrdersState>((set) => ({
  activeOrders: [],
  setOrders: (orders) => set({ activeOrders: orders }),
  addOrderToTop: (order) =>
    set((state) => ({
      activeOrders: [order, ...state.activeOrders.filter((current) => current.id !== order.id)]
    })),
  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      activeOrders: state.activeOrders.map((order) => (order.id === orderId ? { ...order, status } : order))
    }))
}));
