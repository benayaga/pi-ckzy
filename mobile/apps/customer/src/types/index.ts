export type User = {
  id: string;
  phone: string;
  name?: string;
  email?: string;
};

export type Merchant = {
  id: string;
  name: string;
  cuisineType?: string;
  avgPrepTime: number;
  rating?: number;
  isOnline: boolean;
  distanceKm?: number;
  categories?: Array<{ id: string; name: string }>;
  catalogItems?: Array<{
    id: string;
    name: string;
    description?: string;
    price: number;
    isVeg: boolean;
    isAvailable: boolean;
    categoryId?: string | null;
  }>;
};

export type OrderStatus = 'PLACED' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'COMPLETED' | 'CANCELLED';

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  pickupTime: string;
  items?: Array<{ id: string; name: string; quantity: number; price: number }>;
};
