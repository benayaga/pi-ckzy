import { RouteProp, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { api } from '../lib/api';
import type { MerchantRootStackParamList } from '../navigation';
import type { MerchantOrder } from '../types';

function nextStatus(status: MerchantOrder['status']) {
  if (status === 'CONFIRMED') return 'PREPARING';
  if (status === 'PREPARING') return 'READY';
  if (status === 'READY') return 'PICKED_UP';
  return null;
}

function actionLabel(status: MerchantOrder['status']) {
  if (status === 'CONFIRMED') return 'Mark Preparing';
  if (status === 'PREPARING') return 'Mark Ready';
  if (status === 'READY') return 'Mark Picked Up';
  return '';
}

export function OrderDetailScreen() {
  const route = useRoute<RouteProp<MerchantRootStackParamList, 'OrderDetail'>>();

  const query = useQuery({
    queryKey: ['merchant-order-detail', route.params.orderId],
    queryFn: () => api.get<MerchantOrder>(`/orders/${route.params.orderId}`)
  });

  const updateStatus = async (status: MerchantOrder['status'], reason?: string) => {
    await api.patch(`/merchant/orders/${route.params.orderId}/status`, { status, reason });
    await query.refetch();
  };

  if (query.isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (query.error || !query.data) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(query.error as Error)?.message ?? 'Failed'}</Text></View>;

  const order = query.data;
  const statusToSet = nextStatus(order.status);

  return (
    <ScrollView className="flex-1 bg-slate-100 p-4">
      <Text className="text-xl font-bold text-slate-900">{order.orderNumber}</Text>
      <Text className="mt-1 text-sm text-slate-600">Pickup at {new Date(order.pickupTime).toLocaleString()}</Text>
      {!!order.specialInstructions && <Text className="mt-2 rounded-lg bg-amber-50 p-2 text-amber-700">Note: {order.specialInstructions}</Text>}

      <View className="mt-4 rounded-xl bg-white p-4">
        <Text className="mb-2 font-semibold text-slate-900">Items</Text>
        {order.items.map((item) => (
          <View key={item.id} className="mb-2 flex-row justify-between">
            <Text className="text-slate-800">{item.name} x{item.quantity}</Text>
            <Text className="text-slate-700">₹{item.price * item.quantity}</Text>
          </View>
        ))}
      </View>

      {order.status === 'PLACED' && (
        <View className="mt-4 gap-2">
          <Pressable onPress={() => updateStatus('CONFIRMED')} className="rounded-lg bg-green-600 p-3"><Text className="text-center font-semibold text-white">Accept Order</Text></Pressable>
          <Pressable onPress={() => updateStatus('CANCELLED', 'Item unavailable')} className="rounded-lg bg-red-600 p-3"><Text className="text-center font-semibold text-white">Reject Order</Text></Pressable>
        </View>
      )}

      {!!statusToSet && (
        <Pressable onPress={() => updateStatus(statusToSet)} className="mt-4 rounded-lg bg-slate-900 p-3">
          <Text className="text-center font-semibold text-white">{actionLabel(order.status)}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
