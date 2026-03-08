import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type CartState = {
  merchantId: string | null;
  items: CartItem[];
  setMerchant: (merchantId: string | null) => void;
  addItem: (merchantId: string, item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  increaseItem: (id: string) => void;
  decreaseItem: (id: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      merchantId: null,
      items: [],
      setMerchant: (merchantId) => set({ merchantId }),
      addItem: (merchantId, item) =>
        set((state) => {
          const existing = state.items.find((cartItem) => cartItem.id === item.id);
          if (existing) {
            return {
              merchantId,
              items: state.items.map((cartItem) =>
                cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
              )
            };
          }
          return { merchantId, items: [...state.items, { ...item, quantity: 1 }] };
        }),
      removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      increaseItem: (id) =>
        set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)) })),
      decreaseItem: (id) =>
        set((state) => ({
          items: state.items
            .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
            .filter((item) => item.quantity > 0)
        })),
      clearCart: () => set({ merchantId: null, items: [] })
    }),
    {
      name: 'pickzy-customer-cart',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);
