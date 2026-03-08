export type MerchantUser = {
  id: string;
  phone: string;
  name?: string;
  merchantId?: string;
};

export type MerchantOrderStatus = 'PLACED' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'COMPLETED' | 'CANCELLED';

export type MerchantOrder = {
  id: string;
  orderNumber: string;
  status: MerchantOrderStatus;
  pickupTime: string;
  total: number;
  specialInstructions?: string;
  items: Array<{ id: string; name: string; quantity: number; price: number }>;
};

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  description?: string;
  isAvailable: boolean;
};
