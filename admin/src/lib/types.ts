export type AdminMerchant = {
  id: string;
  name: string;
  isActive: boolean;
  isOnline: boolean;
  commissionRate: number;
  totalOrders: number;
  location?: { area?: string };
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  pickupTime: string;
  createdAt: string;
  customer?: { phone?: string };
  merchant?: { name?: string };
  items?: Array<{ id: string; name: string; quantity: number; price: number }>;
};
